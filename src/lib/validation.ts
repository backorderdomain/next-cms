import { z } from "zod";

/**
 * User validation schemas
 */
export const userSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  role: z.enum(["ADMIN", "EDITOR", "AUTHOR"]),
});

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password harus diisi"),
});

/**
 * Article validation schemas
 */
export const articleSchema = z.object({
  title: z.string().min(1, "Judul harus diisi"),
  slug: z.string().min(1, "Slug harus diisi"),
  content: z.string().min(1, "Konten harus diisi"),
  excerpt: z.string().optional(),
  thumbnail: z.string().optional(),
  status: z.enum(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"]),
  scheduledAt: z.string().datetime().optional().nullable(),
  categoryIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
});

/**
 * Page validation schemas
 */
export const pageSchema = z.object({
  title: z.string().min(1, "Judul harus diisi"),
  slug: z.string().min(1, "Slug harus diisi"),
  content: z.string().min(1, "Konten harus diisi"),
  published: z.boolean(),
  order: z.number().int().min(0),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
});

/**
 * Category validation schemas
 */
export const categorySchema = z.object({
  name: z.string().min(1, "Nama kategori harus diisi"),
  slug: z.string().min(1, "Slug harus diisi"),
  description: z.string().optional(),
});

/**
 * Tag validation schemas
 */
export const tagSchema = z.object({
  name: z.string().min(1, "Nama tag harus diisi"),
  slug: z.string().min(1, "Slug harus diisi"),
});

/**
 * Media validation schemas
 */
export const mediaUploadSchema = z.object({
  file: z.instanceof(File),
  alt: z.string().optional(),
});
