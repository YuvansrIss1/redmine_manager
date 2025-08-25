import { Switch, Route } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/theme-context";
import Dashboard from "@/pages/dashboard";
import AuthLogin from "@/pages/auth-login";
import AdminPanel from "@/pages/admin-panel";
import { TaskReminders } from "@/pages/TaskReminders";
import SMTPConfiguration from "@/pages/SMTPConfiguration";
import LogoManagement from "@/pages/logo-management";
import { DatabaseConfiguration } from "@/pages/database-configuration";

import NotFound from "@/pages/not-found";
import { useAuthNew } from "@/hooks/useAuthNew";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const res = await fetch(queryKey[0] as string, {
          credentials: 'include',
        });
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      },
    },
  },
});

function ProtectedRoute({ children, requireAdmin = false }: { 
  children: React.ReactNode; 
  requireAdmin?: boolean;
}) {
  const { isAuthenticated, isAdmin, isLoading } = useAuthNew();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthLogin />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
          <p className="text-gray-600">Admin privileges required to access this page</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={AuthLogin} />
      <Route path="/admin" component={() => (
        <ProtectedRoute requireAdmin={true}>
          <AdminPanel />
        </ProtectedRoute>
      )} />
      <Route path="/task-reminders" component={() => (
        <ProtectedRoute>
          <TaskReminders />
        </ProtectedRoute>
      )} />
      <Route path="/admin/task-reminders" component={() => (
        <ProtectedRoute requireAdmin={true}>
          <TaskReminders />
        </ProtectedRoute>
      )} />
      <Route path="/admin/smtp-config" component={() => (
        <ProtectedRoute requireAdmin={true}>
          <SMTPConfiguration />
        </ProtectedRoute>
      )} />
      <Route path="/admin/logos" component={() => (
        <ProtectedRoute requireAdmin={true}>
          <LogoManagement />
        </ProtectedRoute>
      )} />
      <Route path="/logos" component={() => (
        <ProtectedRoute>
          <LogoManagement />
        </ProtectedRoute>
      )} />
      <Route path="/admin/database" component={() => (
        <ProtectedRoute requireAdmin={true}>
          <DatabaseConfiguration />
        </ProtectedRoute>
      )} />
      <Route path="/database" component={() => (
        <ProtectedRoute>
          <DatabaseConfiguration />
        </ProtectedRoute>
      )} />

      <Route path="/" component={() => (
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      )} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            <Toaster />
            <Router />
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
