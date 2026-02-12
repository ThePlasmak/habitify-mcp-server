import dotenv from 'dotenv'
import { z } from 'zod'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

// Get the directory of this file
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env file from project root (dotenv won't overwrite existing env vars)
dotenv.config({ path: join(__dirname, '../.env') })

// Environment configuration schema
export const envSchema = z.object({
  HABITIFY_API_KEY: z.string().min(1),
  TOOL_GLOB_PATTERNS: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'notice', 'warning', 'error']).default('info').optional(),
})

export type EnvConfig = z.infer<typeof envSchema>

// Parse and validate environment variables
export const env = envSchema.parse(process.env)
