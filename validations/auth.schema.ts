import { z } from "zod";
import { UserStatusType } from "@prisma/client";



export const strongPasswordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters long" })
  .max(72, { message: "Password must not exceed 72 characters" })
  .regex(/[A-Z]/, {
    message: "Password must contain at least one uppercase letter",
  })
  .regex(/[a-z]/, {
    message: "Password must contain at least one lowercase letter",
  })
  .regex(/[0-9]/, {
    message: "Password must contain at least one number",
  })
  .regex(/[^a-zA-Z0-9]/, {
    message: "Password must contain at least one special character",
  });

export const LoginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(1, { message: "Password is required" })
    .max(72, { message: "Invalid email or password" }),
});


export const RegisterSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, { message: "Email is too long" })
    .email({ message: "Invalid email" }),
  password: strongPasswordSchema,
});

const safeText = z
  .string()
  .trim()
  .regex(/^[^<>]*$/, "Special characters like < or > are not allowed");

export const formSchema = z.object({
  fname: safeText
    .min(1, "First name is required")
    .max(50, "First name must be under 50 characters"),
  lname: safeText
    .min(1, "Last name is required")
    .max(50, "Last name must be under 50 characters"),

  uname: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be under 30 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),

  age: z.coerce
    .number({ invalid_type_error: "Please enter a valid age" })
    .int("Age must be a whole number")
    .min(13, "You must be at least 13 years old")
    .max(120, "Please enter a valid age"),

  country: safeText
    .min(1, "Country is required")
    .max(100, "Country must be under 100 characters"),
  city: safeText
    .min(1, "City is required")
    .max(100, "City must be under 100 characters"),
  address: safeText
    .min(1, "Address is required")
    .max(200, "Address must be under 200 characters"),

  phoneNumber: z
    .string()
    .trim()
    .min(6, "Phone number is too short")
    .max(24, "Phone number is too long")
    .regex(/^[0-9+\-()]+$/, "Invalid phone number format"),

  language: safeText
    .min(1, "Language is required")
    .max(50, "Language must be under 100 characters"),
  institutionOrJob: safeText
    .min(1, "Institution or job is required")
    .max(100, "Must be under 100 characters"),

  status: z.nativeEnum(UserStatusType, {
    errorMap: () => ({ message: "Please select a valid status" }),
  }),

  bio: safeText.min(10, "Bio is required")
    .max(255, "Bio must be under 500 characters"),
});






export const createPostSchema = z.object({
  content: z.string().regex(/^[^<>]*$/, { message: "Content cannot contain < or > characters" })
  .max(254, {message: "the text is to long"}).optional().default(""),
  image: z.instanceof(File, {message: "invalid2 image"}).nullable().optional(),
  tags: z.array(z.string()).max(5).optional(),
}).refine((data) => data.content.trim().length > 0 || !!data.image, {
  message: "Post must contain text or an image",
});


export function validateImageFile(file: File): string | null {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
        return "Invalid image type. Only JPEG, PNG, and WebP are allowed.";
    }
    if (file.size > 5 * 1024 * 1024) {
        return "Image is too large (max 5MB).";
    }
    return null;
}



export const updatePostSchema = z.object({
content: z
    .string()
    .regex(/^[^<>]*$/, { message: "Content cannot contain < or > characters" })
    .max(254, { message: "the text is to long" })
    .optional()
    .default(""),
  image: z.instanceof(File, { message: "invalid2 image" }).nullable().optional(),
  tags: z.array(z.string()).max(5).optional(),
});


export const updateCommentSchema = z.object({
  content: z.string().regex(/^[^<>]*$/, { message: "Content cannot contain < or > characters" }).trim()
          .min(1, {message: "comment to short"}).max(254, {message: "comment to long"}),
});





export const verifyOtpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { message: "Verification code must be exactly 6 digits" }),
});