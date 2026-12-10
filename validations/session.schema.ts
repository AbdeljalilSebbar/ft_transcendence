import { z } from "zod";

export interface CreateSessionInput {
  title: string;
  topic: string;
  description?: string;
  mode: "online" | "presentiel";
  location?: string;
  date: string;
  time: string;
  endTime?: string | null;
  capacity?: number | null;
  status?: string;
  isPrivate?: boolean;
  invitees?: string;
  documentUrl?: string | null;
  hostId: string;
}

export function parseMeetingLink(link: string | undefined | null, mode: "online" | "presentiel"): string {
  if (!link) return "";
  const trimmed = link.trim();
  if (mode === "online" && trimmed.length > 0) {
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function parseInvitees(inviteesStr: string | undefined | null): string[] {
  if (!inviteesStr) return [];
  const rawList = inviteesStr.split(/[,;\s\n]+/);
  const cleaned = rawList
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0 && e.includes("@"));
  return Array.from(new Set(cleaned));
}

export function parseCapacity(capacityInput: any): number | null {
  if (capacityInput === "" || capacityInput === null || capacityInput === undefined) {
    return null;
  }
  const parsed = parseInt(String(capacityInput).trim(), 10);
  if (isNaN(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

function getCasablancaDateAndTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${value("hour")}:${value("minute")}`,
  };
}

export const sessionZodSchema = z.object({
  title: z
    .string({ required_error: "Session title is required" })
    .trim()
    .min(3, "Session title must be at least 3 characters")
    .max(150, "Session title cannot exceed 150 characters"),

  topic: z
    .string({ required_error: "Topic / category is required" })
    .trim()
    .min(2, "Topic must be at least 2 characters")
    .max(100, "Topic cannot exceed 100 characters"),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters")
    .optional()
    .default(""),

  mode: z.enum(["online", "presentiel"], {
    errorMap: () => ({ message: "Mode must be 'online' or 'presentiel'" }),
  }),

  location: z.string().trim().min(1, "Link is Required for Session").max(254, "Link is to long"),

  date: z
    .string({ required_error: "Date is required" })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format"),

  time: z
    .string({ required_error: "Start time is required" })
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Start time must use HH:mm format"),

  endTime: z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "End time must use HH:mm format").nullable().optional(),

  capacity: z
    .any()
    .transform(parseCapacity)
    .optional(),

  isPrivate: z
    .union([z.boolean(), z.string()])
    .transform((val) => val === true || val === "true")
    .default(false),

  invitees: z.string().optional().default(""),

  documentUrl: z.string().nullable().optional(),

  hostId: z.string().optional().default(""),
});

export function validateSessionInput(data: any, options: { requireFutureStart?: boolean } = {}): {
  isValid: boolean;
  error?: string;
  parsedData?: CreateSessionInput;
} {
  const result = sessionZodSchema.safeParse({
    ...data,
    location: parseMeetingLink(data.location, data.mode),
  });

  if (!result.success) {
    const firstError = result.error.errors[0]?.message || "Invalid session data";
    return { isValid: false, error: firstError };
  }

  const parsed = result.data;
  if (parsed.time && parsed.endTime && parsed.endTime <= parsed.time) {
    return {
      isValid: false,
      error: "End time must be later than start time",
    };
  }

  if (options.requireFutureStart !== false) {
    const now = getCasablancaDateAndTime();
    if (parsed.date < now.date || (parsed.date === now.date && parsed.time <= now.time)) {
      return {
        isValid: false,
        error: "Session start date and time must be in the future",
      };
    }
  }

  return {
    isValid: true,
    parsedData: parsed as CreateSessionInput,
  };
}