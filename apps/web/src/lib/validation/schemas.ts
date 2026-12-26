import { z } from "zod";

export const uuidSchema = z.string().uuid("Invalid identifier format.");

export const registerSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  displayName: z
    .string()
    .trim()
    .min(1, "Display name is required.")
    .max(100)
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Password is required.").max(128),
});

export const recoverSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
});

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1).max(100).optional(),
    avatarUrl: z.string().url().max(500).nullable().optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    nativeLanguage: z.string().trim().min(2).max(16).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export const createUserVocabularySchema = z.object({
  vocabularyId: uuidSchema,
  customMeaning: z.string().trim().max(1000).nullable().optional(),
  customExample: z.string().trim().max(1000).nullable().optional(),
  personalNote: z.string().trim().max(2000).optional().default(""),
  tags: z.array(z.string().trim().min(1).max(32)).max(20).optional().default([]),
  sourceUrl: z.string().url().max(1000).nullable().optional(),
  sourceContext: z.string().trim().max(1000).nullable().optional(),
  collectionId: uuidSchema.optional(),
});

export const updateUserVocabularySchema = z
  .object({
    customMeaning: z.string().trim().max(1000).nullable().optional(),
    customExample: z.string().trim().max(1000).nullable().optional(),
    personalNote: z.string().trim().max(2000).optional(),
    tags: z.array(z.string().trim().min(1).max(32)).max(20).optional(),
    isArchived: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export const createCollectionSchema = z.object({
  name: z.string().trim().min(1, "Collection name is required.").max(80),
  description: z.string().trim().max(400).optional().default(""),
});

export const collectionWordSchema = z.object({
  userVocabularyId: uuidSchema,
});

export const submitReviewSchema = z.object({
  reviewCardId: uuidSchema,
  rating: z.enum(["again", "hard", "good", "easy"]),
  sessionId: uuidSchema.optional(),
  responseTimeMs: z.number().int().min(0).max(600_000).optional(),
});

export const updateSettingsSchema = z
  .object({
    dailyReviewGoal: z.number().int().min(5).max(500).optional(),
    dailyNewCardsLimit: z.number().int().min(1).max(200).optional(),
    theme: z.enum(["light", "dark", "system"]).optional(),
    autoPlayAudio: z.boolean().optional(),
    extensionPopoverEnabled: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one setting is required.",
  });

export const registerDeviceSchema = z.object({
  deviceName: z.string().trim().min(1, "Device name is required.").max(100),
  browserName: z.string().trim().min(1).max(40).optional().default("chromium"),
  extensionVersion: z
    .string()
    .trim()
    .min(1)
    .max(24)
    .optional()
    .default("0.1.0"),
});
