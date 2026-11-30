import { z } from "zod";
import { BD_PHONE, BUSINESS_TYPES, CATEGORY_SLUGS, DISTRICTS, UNITS } from "@/config/constants";

const trimmed = (min: number, max: number, label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, { error: min <= 1 ? `${label} is required` : `${label} must be at least ${min} characters` })
    .max(max, { error: `${label} must be ${max} characters or fewer` });

export const phoneSchema = z
  .string({ error: "Phone is required" })
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => BD_PHONE.test(v), { error: "Enter a valid Bangladeshi mobile number, e.g. 01712345678" });

export const districtSchema = z.enum(DISTRICTS, { error: "Choose a district" });

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

// ---------- auth ----------
export const signUpSchema = z.object({
  role: z.enum(["customer", "vendor"], { error: "Choose customer or vendor" }),
  full_name: trimmed(2, 80, "Full name"),
  email: z.email({ error: "Enter a valid email address" }).trim().toLowerCase(),
  phone: phoneSchema,
  password: z.string().min(8, { error: "Password must be at least 8 characters" }).max(72),
});

export const signInSchema = z.object({
  email: z.email({ error: "Enter a valid email address" }).trim().toLowerCase(),
  password: z.string().min(1, { error: "Enter your password" }),
  next: z.string().optional(),
});

// ---------- password reset ----------
const newPassword = z
  .object({
    password: z.string().min(8, { error: "Password must be at least 8 characters" }).max(72),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { error: "The two passwords do not match", path: ["confirm"] });

export const forgotPasswordSchema = z.object({
  email: z.email({ error: "Enter a valid email address" }).trim().toLowerCase(),
});

export const resetWithCodeSchema = z
  .object({
    email: z.email({ error: "Enter a valid email address" }).trim().toLowerCase(),
    code: z
      .string()
      .trim()
      .transform((v) => v.replace(/\s/g, ""))
      .refine((v) => /^\d{6,10}$/.test(v), { error: "Enter the code from the email (numbers only)" }),
  })
  .and(newPassword);

export const setPasswordSchema = newPassword;

// ---------- stores ----------
/** What a seller tells us about their business, at sign-up and in store settings. */
export const businessSchema = z.object({
  name: trimmed(2, 80, "Store name"),
  business_type: z.enum(BUSINESS_TYPES, { error: "Choose what kind of seller you are" }),
  categories: z
    .array(z.enum(CATEGORY_SLUGS, { error: "Choose from the list" }))
    .min(1, { error: "Choose at least one thing you sell" })
    .transform((list) => [...new Set(list)]),
  years_active: z
    .union([z.literal(""), z.coerce.number({ error: "Enter a number" }).int({ error: "Whole years only" }).min(0).max(80, { error: "Enter 80 or fewer" })])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  district: districtSchema,
  address: trimmed(5, 300, "Address"),
  description: trimmed(20, 600, "Description"),
  trade_licence: z
    .string()
    .trim()
    .max(40, { error: "Licence number must be 40 characters or fewer" })
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || v.length >= 3, { error: "Licence number looks too short" }),
  social_url: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? (/^https?:\/\//i.test(v) ? v.replace(/^http:/i, "https:") : `https://${v}`) : null))
    .refine((v) => v === null || z.url({ protocol: /^https$/ }).safeParse(v).success, { error: "Enter a full link, e.g. facebook.com/yourpage" }),
});

/** Reads a form, keeping every ticked category (Object.fromEntries would keep only one). */
export function storeFormInput(formData: FormData): Record<string, FormDataEntryValue | FormDataEntryValue[]> {
  return { ...Object.fromEntries(formData), categories: formData.getAll("categories") };
}

export const vendorSignUpSchema = businessSchema.extend({
  full_name: trimmed(2, 80, "Full name"),
  email: z.email({ error: "Enter a valid email address" }).trim().toLowerCase(),
  phone: phoneSchema,
  password: z.string().min(8, { error: "Password must be at least 8 characters" }).max(72),
});

export const storeSchema = businessSchema.extend({
  owner_name: trimmed(2, 80, "Owner name"),
  phone: phoneSchema,
  logo_url: z.url({ error: "Upload a logo" }).nullable().optional(),
  document_url: optionalText(300),
});

// ---------- products ----------
export const productSchema = z
  .object({
    name: trimmed(2, 120, "Product name"),
    category: z.enum(CATEGORY_SLUGS, { error: "Choose a category" }),
    description: trimmed(10, 4000, "Description"),
    price: z.coerce.number({ error: "Enter a price" }).positive({ error: "Price must be more than 0" }).max(10_000_000),
    unit: z.enum(UNITS, { error: "Choose a unit" }),
    stock: z.coerce.number({ error: "Enter stock" }).int({ error: "Stock must be a whole number" }).min(0).max(1_000_000),
    min_quantity: z.coerce.number().int().min(1, { error: "Minimum is at least 1" }).max(1000).default(1),
    origin_district: z
      .union([districtSchema, z.literal("")])
      .optional()
      .transform((v) => (v ? v : null)),
    harvest_date: z
      .string()
      .optional()
      .transform((v) => (v ? v : null))
      .refine((v) => v === null || !Number.isNaN(Date.parse(v)), { error: "Enter a valid date" }),
    gi_certificate: z
      .string()
      .trim()
      .max(60, { error: "Keep it under 60 characters" })
      .optional()
      .transform((v) => (v ? v : null))
      .refine((v) => v === null || v.length >= 2, { error: "That number looks too short" }),
    images: z.array(z.url()).min(1, { error: "Add at least one photo" }).max(6, { error: "Up to 6 photos" }),
    is_active: z.coerce.boolean().default(true),
  })
  .refine((p) => p.category !== "gi_product" || p.origin_district, {
    error: "GI products need an origin district",
    path: ["origin_district"],
  });

export type ProductInput = z.infer<typeof productSchema>;

// ---------- checkout ----------
export const checkoutSchema = z.object({
  name: trimmed(2, 80, "Name"),
  phone: phoneSchema,
  district: districtSchema,
  address: trimmed(5, 300, "Address"),
  note: optionalText(300),
});

export const reasonSchema = z.string().trim().min(3, { error: "Please give a short reason" }).max(500);
