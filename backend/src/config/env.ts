import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });

export const env = {
  port: Number(process.env.PORT) || 4499,
  dbHost: process.env.DB_HOST || 'localhost',
  dbUser: process.env.DB_USER || 'root',
  dbPassword: process.env.DB_PASSWORD || '',
  dbName: process.env.DB_NAME || 'polyglot_translator',
  jwtSecret: process.env.JWT_SECRET || 'dev_fallback_jwt_secret',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
};