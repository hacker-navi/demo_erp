import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import settings from './src/config/settings.js';
import { connectDB, closeDB } from './src/config/db.js';
import errorHandler from './src/middleware/errorHandler.js';
import rateLimiter from './src/middleware/rateLimiter.js';
import { success_response } from './src/utils/responses.js';

// Routers
import authRouter from './src/routes/auth.js';
import adminRouter from './src/routes/admin.js';
import facultyRouter from './src/routes/faculty.js';
import studentRouter from './src/routes/student.js';
import aiRouter from './src/routes/ai.js';
import reportsRouter from './src/routes/reports.js';

// Setup file/dir helpers for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express App
const app = express();
const PORT = process.env.PORT || 8000;

// Log application startup
console.log(`🚀 Starting ${settings.APP_NAME} v${settings.APP_VERSION}`);

// Ensure directories exist
fs.mkdirSync(settings.UPLOAD_DIR, { recursive: true });
fs.mkdirSync(settings.REPORTS_DIR, { recursive: true });

// ── Middlewares ─────────────────────────────────────────────────────────────
app.use(morgan('dev')); // Logger
app.use(express.json()); // Body parser

// CORS Middleware
app.use(cors({
  origin: settings.ALLOWED_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Apply rate limiter globally
app.use(rateLimiter);

// ── Static Files (uploaded notes, avatars) ────────────────────────────────────
app.use('/uploads', express.static(path.resolve(settings.UPLOAD_DIR)));

// ── Register Routes ──────────────────────────────────────────────────────────
const API_PREFIX = "/api/v1";

app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/admin`, adminRouter);
app.use(`${API_PREFIX}/faculty`, facultyRouter);
app.use(`${API_PREFIX}/student`, studentRouter);
app.use(`${API_PREFIX}/ai`, aiRouter);
app.use(`${API_PREFIX}/reports`, reportsRouter);

// ── Health Checks ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  const { content, statusCode } = success_response(
    { version: settings.APP_VERSION, database: "MongoDB" },
    `✅ ${settings.APP_NAME} is running!`
  );
  res.status(statusCode).json(content);
});

app.get('/health', (req, res) => {
  res.json({
    status: "healthy",
    database: "mongodb",
    app: settings.APP_NAME
  });
});

// ── Global Exception Handler ──────────────────────────────────────────────────
app.use(errorHandler);

// Connect to DB and Start Listening
const startServer = async () => {
  await connectDB();
  
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Server is running on port ${PORT}`);
    console.log(`✅ API base path: http://localhost:${PORT}${API_PREFIX}`);
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log('\n👋 Shutting down server...');
    server.close(async () => {
      await closeDB();
      console.log('✅ Server shutdown complete.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer().catch(err => {
  console.error('❌ Server failed to start:', err);
  process.exit(1);
});
