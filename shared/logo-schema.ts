import { pgTable, text, serial, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const logos = pgTable("logos", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull().default("primary"), // 'primary', 'secondary', 'icon', 'wordmark', 'symbol', 'alternate'
  theme: text("theme").notNull().default("color"), // 'light', 'dark', 'color', 'monochrome'
  usage: text("usage").notNull().default("web"), // 'web', 'print', 'mobile', 'social', 'email', 'all'
  size: text("size").notNull().default("medium"), // 'small', 'medium', 'large', 'extra-large'
  format: text("format").notNull(), // 'svg', 'png', 'jpg', 'webp'
  filename: text("filename").notNull(),
  thumbnailFilename: text("thumbnail_filename").notNull(),
  originalName: text("original_name").notNull(),
  fileSize: integer("file_size").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  tags: jsonb("tags").$type<string[]>().default([]),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertLogoSchema = createInsertSchema(logos);
export const selectLogoSchema = createSelectSchema(logos);

export type Logo = z.infer<typeof selectLogoSchema>;
export type InsertLogo = z.infer<typeof insertLogoSchema>;