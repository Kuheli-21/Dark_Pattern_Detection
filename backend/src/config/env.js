const dotenv = require('dotenv');
const path = require('path');
const { z } = require('zod');

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  JWT_ACCESS_SECRET: z.string().min(1, 'JWT_ACCESS_SECRET is required'),
  JWT_REFRESH_SECRET: z.string().min(1, 'JWT_REFRESH_SECRET is required'),
  AI_SERVICE_URL: z.string().min(1, 'AI_SERVICE_URL is required'),
  CORS_ORIGINS: z.string().default('*'),
  KEEP_ALIVE_URL: z.string().optional().default(''),
  RENDER_EXTERNAL_URL: z.string().optional().default(''),
  KEEP_ALIVE_INTERVAL_MINUTES: z.coerce.number().default(10),
  KEEP_ALIVE_AI: z
    .string()
    .optional()
    .default('true')
    .transform((v) => v.toLowerCase() !== 'false'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment variables:', parsedEnv.error.format());
  throw new Error('Invalid environment variables schema validation failure');
}

module.exports = parsedEnv.data;
