import { z } from "zod";
import { ORDER_STATUSES } from "./types";

export const checkoutSchema = z.object({
  customer_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name is too long."),
  customer_phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(20, "Phone number is too long.")
    .regex(/^[+\d\s\-()]+$/, "Phone number may only contain digits, spaces, +, -, or parentheses."),
  street_address: z
    .string()
    .trim()
    .min(5, "Please enter your full street address.")
    .max(200, "Street address is too long."),
  area: z.string().trim().max(100, "Area name is too long.").optional().default(""),
  city: z
    .string()
    .trim()
    .min(2, "Please enter your city.")
    .max(80, "City name is too long."),
  delivery_notes: z.string().trim().max(300, "Notes are too long.").optional().default(""),
  save_address: z.boolean().optional().default(true),
  address_label: z.string().trim().max(40).optional().default("Home"),
  payment_method: z.literal("COD"),
  restaurant_id: z.string().uuid("Invalid restaurant selected."),
  items: z
    .array(
      z.object({
        food_item_id: z.string().uuid("Invalid food item."),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Your cart is empty."),
});

export const restaurantSchema = z.object({
  name: z.string().trim().min(2, "Restaurant name is required.").max(100),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens."),
  description: z.string().trim().max(500).optional().default(""),
  cuisine_type: z.string().trim().min(2, "Cuisine type is required.").max(60),
  image_url: z.string().trim().max(500).optional().default(""),
  address: z.string().trim().min(4, "Address is required.").max(200),
  delivery_time_min: z.coerce.number().int().min(5).max(180),
  delivery_time_max: z.coerce.number().int().min(5).max(240),
  delivery_fee: z.coerce.number().min(0).max(100),
  min_order_amount: z.coerce.number().min(0).max(500),
  rating_display: z.coerce.number().min(0).max(5),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
}).refine((data) => data.delivery_time_max >= data.delivery_time_min, {
  message: "Max delivery time must be greater than or equal to min delivery time.",
  path: ["delivery_time_max"],
});

export const foodItemSchema = z.object({
  restaurant_id: z.string().uuid("Please choose a restaurant."),
  category_id: z.string().uuid("Please choose a valid category.").nullable().optional(),
  name: z.string().trim().min(2, "Dish name is required.").max(120),
  description: z.string().trim().max(500).optional().default(""),
  price: z.coerce.number().positive("Price must be greater than 0.").max(10000),
  image_url: z.string().trim().max(500).optional().default(""),
  is_vegetarian: z.boolean().default(false),
  is_popular: z.boolean().default(false),
  is_available: z.boolean().default(true),
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES as [string, ...string[]]),
});
