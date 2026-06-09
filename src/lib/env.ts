import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DATABASE_AUTH_TOKEN: z.string().optional(),
  STORAGE_TYPE: z.enum(["vercel", "local"]).default("local"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  CORS_ORIGIN: z.string().default("*"),
  MAX_FILE_SIZE: z.coerce.number().default(5 * 1024 * 1024),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
