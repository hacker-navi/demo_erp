import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config();

const settings = {
  APP_NAME: process.env.APP_NAME || "CampusConnect ERP",
  APP_VERSION: process.env.APP_VERSION || "1.0.0",
  DEBUG: process.env.DEBUG === 'true',
  ENVIRONMENT: process.env.ENVIRONMENT || "production",

  // MongoDB configuration
  MONGODB_URL: process.env.MONGODB_URL || "mongodb://localhost:27017",
  MONGODB_DB_NAME: process.env.MONGODB_DB_NAME || "campusconnect",

  // JWT Security
  SECRET_KEY: process.env.SECRET_KEY || "changeme-in-production-use-a-long-random-string",
  ALGORITHM: process.env.ALGORITHM || "HS256",
  ACCESS_TOKEN_EXPIRE_MINUTES: parseInt(process.env.ACCESS_TOKEN_EXPIRE_MINUTES || '30', 10),
  REFRESH_TOKEN_EXPIRE_DAYS: parseInt(process.env.REFRESH_TOKEN_EXPIRE_DAYS || '7', 10),

  // Mail Settings (Gmail SMTP)
  MAIL_USERNAME: process.env.MAIL_USERNAME || "",
  MAIL_PASSWORD: process.env.MAIL_PASSWORD || "",
  MAIL_FROM: process.env.MAIL_FROM || "",
  MAIL_PORT: parseInt(process.env.MAIL_PORT || '587', 10),
  MAIL_SERVER: process.env.MAIL_SERVER || "smtp.gmail.com",

  // OpenAI Integration
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",

  // File Uploads
  UPLOAD_DIR: process.env.UPLOAD_DIR || "uploads",
  REPORTS_DIR: process.env.REPORTS_DIR || "reports",
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB || '50', 10),

  // CORS Settings
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",

  get ALLOWED_ORIGINS() {
    return [
      this.FRONTEND_URL,
      "http://localhost:3000",
      "http://localhost:5173",
      "https://campusconnect-erp.onrender.com",
    ];
  }
};

export default settings;
