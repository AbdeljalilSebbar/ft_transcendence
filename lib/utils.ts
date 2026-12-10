import { z } from "zod";

export const UserStatusType = {
  STUDENT: "STUDENT",
  EMPLOYEE: "EMPLOYEE",
} as const;
export type UserStatusType = (typeof UserStatusType)[keyof typeof UserStatusType];

export const ProfileValidationSchema = z.object({
    firstName: z
        .string({ message: "Invalid first name" })
        .min(1, { message: "Invalid first name" })
        .max(49, { message: "Invalid first name" }),

    lastName: z
        .string({ message: "Invalid last name" })
        .min(1, { message: "Invalid last name" })
        .max(49, { message: "Invalid last name" }),

    language: z
        .string({ message: "Invalid language selection" })
        .min(1, { message: "Invalid language selection" })
        .max(49, { message: "Invalid language selection" }),

    phoneNumber: z
        .string({ message: "Invalid phone number" })
        .trim()
        .min(1, { message: "Invalid phone number" })
        .max(20, { message: "Invalid phone number" })
        .regex(/^\+?\s*[0-9]+(?:\s+[0-9]+)*$/, { message: "Invalid phone number" }),

    city: z
        .string({ message: "Invalid city selection" })
        .min(1, { message: "Invalid city selection" })
        .max(49, { message: "Invalid city selection" }),

    address: z
        .string({ message: "Invalid address" })
        .min(1, { message: "Invalid address" })
        .max(149, { message: "Invalid address" }),
    country: z
        .string({ message: "Invalid country selection" })
        .min(1, { message: "Invalid country selection" })
        .max(49, { message: "Invalid country selection" }),

    status: z
        .enum([UserStatusType.STUDENT, UserStatusType.EMPLOYEE], { message: "Invalid status selection" }),

    institutionOrJob: z
        .string({ message: "Invalid institution or job" })
        .min(1, { message: "Invalid institution or job" })
        .max(99, { message: "Invalid institution or job" }),
    Age: z
        .number().nonnegative({ message: "Invalid age" })
        .gt(0, { message: "Invalid age" })
        .lt(100, { message: "Invalid age" })
        .optional()

});


export const SkillValidationSchema = z.object({
    skillName: z
        .string({ message: "Please enter a valid skill name." })
        .min(1, { message: "Please select a skill name." })
        .max(254, { message: "Skill name is too long." }),

    years: z
        .number({ message: "Years of experience must be a number." })
        .int({ message: "Years of experience must be a whole number." })
        .min(0, { message: "Years of experience cannot be negative." })
        .max(50, { message: "Years of experience cannot exceed 50 years." }),

    rate: z
        .number({ message: "Skill rating must be a number." })
        .int({ message: "Skill rating must be a whole number." })
        .min(1, { message: "Skill rating must be at least 1." })
        .max(5, { message: "Skill rating cannot exceed 5." })
});

export interface SearchableUser {
  first_name?: string | null;
  last_name?: string | null;
}

export function matchesSearch(user: SearchableUser | null | undefined, query: string): boolean {
  if (!query) return true;
  if (!user) return false;

  const q = query.toLowerCase().trim();
  const firstName = (user.first_name || "").toLowerCase();
  const lastName = (user.last_name || "").toLowerCase();
  const fullName = `${firstName} ${lastName}`.trim();

  return firstName.includes(q) || lastName.includes(q) || fullName.includes(q);
}
