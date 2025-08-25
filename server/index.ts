// Set environment variables before importing any modules
if (!process.env.GEMINI_API_KEY) {
  process.env.GEMINI_API_KEY = "AIzaSyC1t1MLCGraEOV1UvevlP-roT2MJT71dH8";
}

// Set default Redmine configuration for task reminders
if (!process.env.REDMINE_BASE_URL) {
  process.env.REDMINE_BASE_URL = "https://pmt.infinitisoftware.net";
}
if (!process.env.REDMINE_API_KEY) {
  process.env.REDMINE_API_KEY = "bc756cd16deb6113dbf7800927d173c36f7e33be";
}
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "postgresql://root:infiniti@localhost:5434/redmine_monitor";
}


// Initialize custom SMTP service (manual configuration via admin interface)
import { customSMTPService } from "./custom-smtp-service";

console.log('Custom SMTP service ready for manual configuration via admin interface');

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import mysqlRoutes from "./mysql-routes";
import redmineRoutes from "./redmine-routes";
import { setupVite, serveStatic, log } from "./vite";
import { schedulerService } from "./services/scheduler";
import { createDefaultAdmin } from "./seed-admin";
import { sessionCleanupService } from "./services/session-cleanup";
import "dotenv/config";
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static files from client/public directory
app.use(express.static('client/public'));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Add Redmine API routes
  app.use("/api/redmine", redmineRoutes);
  
  // Add MySQL routes BEFORE the old routes to give them priority
  app.use(mysqlRoutes);
  
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, async () => {
    log(`serving on port ${port}`);
    
    // Initialize background services after server starts
    try {
      await createDefaultAdmin();
      // Initialize session cleanup service
      console.log('Session cleanup service:', sessionCleanupService ? 'initialized' : 'failed');
      console.log('Background services initialized successfully');
    } catch (error) {
      console.error('Failed to initialize background services:', error);
    }
  });
})();
