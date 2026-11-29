import { z } from "zod";

export const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
export const passwordSchema = z.string().min(10).max(72).refine((value) => new TextEncoder().encode(value).length <= 72);
const imageUrlSchema = z.union([
  z.literal(""),
  z.string().url().max(2048).refine((value) => value.startsWith("https://") || value.startsWith("http://")),
]);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema,
});

export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(10000),
  price: z.coerce.number().positive().max(10000000),
  compareAtPrice: z.union([z.literal(""), z.coerce.number().positive().max(10000000)]).optional(),
  categoryId: z.union([z.literal(""), z.string().uuid()]).optional(),
  imageUrl: imageUrlSchema.optional(),
  galleryUrls: z.array(z.string().url().max(2048).refine((value) => value.startsWith("https://") || value.startsWith("http://"))).max(8).optional(),
  stock: z.coerce.number().int().min(0).max(1000000),
  isActive: z.enum(["on", "true", "false"]).optional(),
}).refine((value) => !value.compareAtPrice || Number(value.compareAtPrice) > value.price, {
  path: ["compareAtPrice"],
  message: "Compare-at price must be greater than the selling price.",
});

export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).optional(),
  imageUrl: imageUrlSchema.optional(),
  isActive: z.enum(["on", "true", "false"]).optional(),
});

export const checkoutSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().min(1).max(99),
  })).min(1).max(50),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: emailSchema,
  phone: z.string().trim().min(5).max(40),
  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().min(2).max(20),
});
