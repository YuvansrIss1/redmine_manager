import express, { Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { dirname } from "path";
import sharp from "sharp";
import { z } from "zod";
import { db } from "./db";
import { logos } from "../shared/schema";
import { eq, and, like, or } from "drizzle-orm";

interface RequestWithFile extends Request {
  file?: Express.Multer.File;
}

interface RequestWithFiles extends Request {
  files?: Express.Multer.File[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Ensure upload directories exist
const uploadsDir = path.join(process.cwd(), 'uploads');
const logosDir = path.join(uploadsDir, 'logos');
const thumbnailsDir = path.join(logosDir, 'thumbnails');

async function ensureDirectories() {
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.mkdir(logosDir, { recursive: true });
    await fs.mkdir(thumbnailsDir, { recursive: true });
  } catch (error) {
    console.error('Error creating directories:', error);
  }
}

// Initialize directories
ensureDirectories();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    await ensureDirectories();
    cb(null, logosDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `logo-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, SVG, and WebP are allowed.'));
    }
  }
});

// Validation schemas
const LogoUploadSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  category: z.enum(['primary', 'secondary', 'icon', 'wordmark', 'symbol', 'alternate']).default('primary'),
  theme: z.enum(['light', 'dark', 'color', 'monochrome']).default('color'),
  usage: z.enum(['web', 'print', 'mobile', 'social', 'email', 'all']).default('web'),
  size: z.enum(['small', 'medium', 'large', 'extra-large']).default('medium'),
  tags: z.string().optional(),
});

const LogoUpdateSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  category: z.enum(['primary', 'secondary', 'icon', 'wordmark', 'symbol', 'alternate']).optional(),
  theme: z.enum(['light', 'dark', 'color', 'monochrome']).optional(),
  usage: z.enum(['web', 'print', 'mobile', 'social', 'email', 'all']).optional(),
  size: z.enum(['small', 'medium', 'large', 'extra-large']).optional(),
  tags: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

// Helper function to get image dimensions
async function getImageDimensions(filePath: string): Promise<{ width: number; height: number }> {
  try {
    const metadata = await sharp(filePath).metadata();
    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
    };
  } catch (error) {
    console.error('Error getting image dimensions:', error);
    return { width: 0, height: 0 };
  }
}

// Helper function to create thumbnail
async function createThumbnail(inputPath: string, outputPath: string): Promise<void> {
  try {
    await sharp(inputPath)
      .resize(300, 300, { 
        fit: 'inside',
        withoutEnlargement: true 
      })
      .png()
      .toFile(outputPath);
  } catch (error) {
    console.error('Error creating thumbnail:', error);
  }
}

// GET /api/logos/variations - Get all logo variations
router.get('/variations', async (req: Request, res: Response) => {
  try {
    const { category, theme, usage, search } = req.query;
    
    let query = db.select().from(logos);
    const conditions = [];
    
    if (category && category !== 'all') {
      conditions.push(eq(logos.category, category as string));
    }
    
    if (theme && theme !== 'all') {
      conditions.push(eq(logos.theme, theme as string));
    }
    
    if (usage && usage !== 'all') {
      conditions.push(or(
        eq(logos.usage, usage as string),
        eq(logos.usage, 'all')
      ));
    }
    
    if (search) {
      conditions.push(or(
        like(logos.name, `%${search}%`),
        like(logos.description, `%${search}%`)
      ));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    const logoVariations = await query;
    
    // Add full URLs for file access
    const logosWithUrls = logoVariations.map(logo => ({
      ...logo,
      url: `/uploads/logos/${logo.filename}`,
      previewUrl: `/uploads/logos/thumbnails/${logo.thumbnailFilename}`,
    }));
    
    res.json(logosWithUrls);
  } catch (error) {
    console.error('Error fetching logo variations:', error);
    res.status(500).json({ error: 'Failed to fetch logo variations' });
  }
});

// POST /api/logos/upload - Upload new logo variation
router.post('/upload', upload.single('logo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const validation = LogoUploadSchema.safeParse(req.body);
    if (!validation.success) {
      // Clean up uploaded file
      await fs.unlink(req.file.path);
      return res.status(400).json({ error: validation.error.issues });
    }

    const data = validation.data;
    const file = req.file;
    
    // Get image dimensions
    const dimensions = await getImageDimensions(file.path);
    
    // Create thumbnail
    const thumbnailFilename = `thumb-${file.filename}`;
    const thumbnailPath = path.join(thumbnailsDir, thumbnailFilename);
    await createThumbnail(file.path, thumbnailPath);
    
    // Determine format from mimetype
    const formatMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/svg+xml': 'svg',
      'image/webp': 'webp',
    };
    
    const format = formatMap[file.mimetype] || 'unknown';
    const name = data.name || path.parse(file.originalname).name;
    const tags = data.tags ? data.tags.split(',').map(tag => tag.trim()) : [];
    
    // Insert into database
    const [newLogo] = await db.insert(logos).values({
      name,
      description: data.description,
      category: data.category,
      theme: data.theme,
      usage: data.usage,
      size: data.size,
      format,
      filename: file.filename,
      thumbnailFilename,
      originalName: file.originalname,
      fileSize: file.size,
      width: dimensions.width,
      height: dimensions.height,
      tags,
      isActive: true,
    }).returning();
    
    const logoWithUrls = {
      ...newLogo,
      url: `/uploads/logos/${newLogo.filename}`,
      previewUrl: `/uploads/logos/thumbnails/${newLogo.thumbnailFilename}`,
    };
    
    res.status(201).json(logoWithUrls);
  } catch (error) {
    console.error('Error uploading logo:', error);
    
    // Clean up uploaded file if it exists
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (cleanupError) {
        console.error('Error cleaning up file:', cleanupError);
      }
    }
    
    res.status(500).json({ error: 'Failed to upload logo' });
  }
});

// GET /api/logos/variations/:id - Get specific logo variation
router.get('/variations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [logo] = await db
      .select()
      .from(logos)
      .where(eq(logos.id, parseInt(id)))
      .limit(1);
    
    if (!logo) {
      return res.status(404).json({ error: 'Logo not found' });
    }
    
    const logoWithUrls = {
      ...logo,
      url: `/uploads/logos/${logo.filename}`,
      previewUrl: `/uploads/logos/thumbnails/${logo.thumbnailFilename}`,
    };
    
    res.json(logoWithUrls);
  } catch (error) {
    console.error('Error fetching logo:', error);
    res.status(500).json({ error: 'Failed to fetch logo' });
  }
});

// PATCH /api/logos/variations/:id - Update logo variation
router.patch('/variations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const validation = LogoUpdateSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.issues });
    }
    
    const data = validation.data;
    
    const [updatedLogo] = await db
      .update(logos)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(logos.id, parseInt(id)))
      .returning();
    
    if (!updatedLogo) {
      return res.status(404).json({ error: 'Logo not found' });
    }
    
    const logoWithUrls = {
      ...updatedLogo,
      url: `/uploads/logos/${updatedLogo.filename}`,
      previewUrl: `/uploads/logos/thumbnails/${updatedLogo.thumbnailFilename}`,
    };
    
    res.json(logoWithUrls);
  } catch (error) {
    console.error('Error updating logo:', error);
    res.status(500).json({ error: 'Failed to update logo' });
  }
});

// DELETE /api/logos/variations/:id - Delete logo variation
router.delete('/variations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get logo details first
    const [logo] = await db
      .select()
      .from(logos)
      .where(eq(logos.id, parseInt(id)))
      .limit(1);
    
    if (!logo) {
      return res.status(404).json({ error: 'Logo not found' });
    }
    
    // Delete files
    try {
      await fs.unlink(path.join(logosDir, logo.filename));
      await fs.unlink(path.join(thumbnailsDir, logo.thumbnailFilename));
    } catch (fileError) {
      console.error('Error deleting files:', fileError);
      // Continue with database deletion even if file deletion fails
    }
    
    // Delete from database
    await db.delete(logos).where(eq(logos.id, parseInt(id)));
    
    res.json({ message: 'Logo deleted successfully' });
  } catch (error) {
    console.error('Error deleting logo:', error);
    res.status(500).json({ error: 'Failed to delete logo' });
  }
});

// POST /api/logos/bulk-upload - Bulk upload logos
router.post('/bulk-upload', upload.array('logos', 10), async (req, res) => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const validation = LogoUploadSchema.safeParse(req.body);
    if (!validation.success) {
      // Clean up uploaded files
      for (const file of req.files) {
        try {
          await fs.unlink(file.path);
        } catch (error) {
          console.error('Error cleaning up file:', error);
        }
      }
      return res.status(400).json({ error: validation.error.issues });
    }

    const data = validation.data;
    const uploadedLogos = [];
    
    for (const file of req.files) {
      try {
        // Get image dimensions
        const dimensions = await getImageDimensions(file.path);
        
        // Create thumbnail
        const thumbnailFilename = `thumb-${file.filename}`;
        const thumbnailPath = path.join(thumbnailsDir, thumbnailFilename);
        await createThumbnail(file.path, thumbnailPath);
        
        // Determine format from mimetype
        const formatMap: Record<string, string> = {
          'image/jpeg': 'jpg',
          'image/png': 'png',
          'image/svg+xml': 'svg',
          'image/webp': 'webp',
        };
        
        const format = formatMap[file.mimetype] || 'unknown';
        const name = data.name || path.parse(file.originalname).name;
        const tags = data.tags ? data.tags.split(',').map(tag => tag.trim()) : [];
        
        // Insert into database
        const [newLogo] = await db.insert(logos).values({
          name,
          description: data.description,
          category: data.category,
          theme: data.theme,
          usage: data.usage,
          size: data.size,
          format,
          filename: file.filename,
          thumbnailFilename,
          originalName: file.originalname,
          fileSize: file.size,
          width: dimensions.width,
          height: dimensions.height,
          tags,
          isActive: true,
        }).returning();
        
        uploadedLogos.push({
          ...newLogo,
          url: `/uploads/logos/${newLogo.filename}`,
          previewUrl: `/uploads/logos/thumbnails/${newLogo.thumbnailFilename}`,
        });
      } catch (error) {
        console.error(`Error processing file ${file.filename}:`, error);
        // Clean up this file but continue with others
        try {
          await fs.unlink(file.path);
        } catch (cleanupError) {
          console.error('Error cleaning up file:', cleanupError);
        }
      }
    }
    
    res.status(201).json({
      message: `Successfully uploaded ${uploadedLogos.length} logos`,
      logos: uploadedLogos,
    });
  } catch (error) {
    console.error('Error bulk uploading logos:', error);
    res.status(500).json({ error: 'Failed to bulk upload logos' });
  }
});

export { router as logoRoutes };