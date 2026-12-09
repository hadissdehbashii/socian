import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(3)
  .max(32)
  .regex(/^[a-zA-Z0-9_]+$/, "Use letters, numbers, and underscores");

export const registerSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(100),
  username: usernameSchema,
  displayName: z.string().min(1).max(80),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(100),
});

export const verifyEmailSchema = z.object({
  token: z.string().max(200).optional(),
});

export const oauthCompleteSchema = z.object({
  username: usernameSchema,
  displayName: z.string().min(1).max(80),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const oauthLinkSchema = z.object({
  password: z.string().min(1).max(100),
});

export const privacyLevelSchema = z.enum(["public", "connections", "private"]);

export const patchMeSchema = z.object({
  displayName: z.string().min(1).max(80).optional(),
  bio: z.string().max(1200).optional(),
  languages: z.array(z.string().max(40)).max(12).optional(),
  interests: z.array(z.string().max(40)).max(24).optional(),
  intentions: z.array(z.enum(["friendship", "intellectual", "romance"])).max(3).optional(),
  favoriteElements: z.array(z.enum(["Ne", "Ni", "Se", "Si", "Te", "Ti", "Fe", "Fi"])).max(8).optional(),
  typeCode: z
    .enum([
      "ILE",
      "SEI",
      "ESE",
      "LII",
      "SLE",
      "IEI",
      "EIE",
      "LSI",
      "SEE",
      "ILI",
      "LIE",
      "ESI",
      "IEE",
      "SLI",
      "LSE",
      "EII",
    ])
    .nullable()
    .optional(),
  typeSource: z.enum(["assessment", "self", "unset"]).optional(),
});

export const patchPrivacySchema = z.object({
  type: privacyLevelSchema.optional(),
  bio: privacyLevelSchema.optional(),
  interests: privacyLevelSchema.optional(),
  languages: privacyLevelSchema.optional(),
  intentions: privacyLevelSchema.optional(),
  city: privacyLevelSchema.optional(),
});

export const answerSchema = z.object({
  questionId: z.string().min(1),
  optionId: z.string().min(1),
  latencyMs: z.number().int().nonnegative().optional(),
});

const emptyToUndef = z
  .string()
  .optional()
  .transform((value) => (value == null || value === "" ? undefined : value));

export const peopleQuerySchema = z.object({
  type: emptyToUndef.pipe(
    z
      .string()
      .max(4)
      .regex(/^[A-Za-z]{3,4}$/)
      .optional(),
  ),
  quadra: emptyToUndef.pipe(z.enum(["alpha", "beta", "gamma", "delta"]).optional()),
  interest: emptyToUndef.pipe(z.string().max(40).optional()),
  q: emptyToUndef.pipe(z.string().max(40).optional()),
});

export const reportSchema = z.object({
  username: z.string().min(3),
  reason: z.enum(["harassment", "spam", "impersonation", "unsafe", "other"]),
  details: z.string().max(2000).optional(),
});

export const blockSchema = z.object({
  username: z.string().min(3),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PatchMeInput = z.infer<typeof patchMeSchema>;
