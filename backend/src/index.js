import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

import authRoutes from './routes/auth.js';
import clientRoutes from './routes/clients.js';
import strategyRoutes from './routes/strategies.js';
import calendarRoutes from './routes/calendars.js';
import postRoutes from './routes/posts.js';
import deliverableRoutes from './routes/deliverables.js';
import reportRoutes from './routes/reports.js';
import exportRoutes from './routes/exports.js';
import aiRoutes from './routes/ai.js';
import teamRoutes from './routes/team.js';

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  OPENROUTER_API_KEY: z.string().optional(),
  APP_URL: z.string().url().optional().or(z.literal(''))
});

const envResult = envSchema.safeParse(process.env);

if (!envResult.success) {
  console.error('Invalid environment configuration:', envResult.error.flatten().fieldErrors);
  process.exit(1);
}

if (!process.env.NVIDIA_API_KEY && !process.env.OPENROUTER_API_KEY) {
  console.warn('No AI API key set. AI generation endpoints will fail until NVIDIA_API_KEY or OPENROUTER_API_KEY is configured.');
}

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false
}));

app.use(cors({
  origin: process.env.APP_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'AI rate limit exceeded. Please wait before making more AI requests.' }
});

app.use('/api/', limiter);
app.use('/api/ai/', aiLimiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Make prisma available in routes
app.use((req, res, next) => {
  req.prisma = prisma;
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'AgencyPilot AI Backend',
    ai: Boolean(process.env.NVIDIA_API_KEY || process.env.OPENROUTER_API_KEY),
    database: Boolean(process.env.DATABASE_URL)
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/strategies', strategyRoutes);
app.use('/api/calendars', calendarRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/deliverables', deliverableRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/exports', exportRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/team', teamRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  console.error(err.stack);
  
  if (err.name === 'ZodError') {
    return res.status(400).json({ 
      error: 'Validation error', 
      details: err.errors 
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' });
  }

  res.status(err.status || 500).json({ 
    error: err.message || 'Internal server error' 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

const server = app.listen(PORT, () => {
  console.log(`\n🚀 AgencyPilot AI Backend running on port ${PORT}`);
  console.log(`📡 Health: http://localhost:${PORT}/api/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}\n`);
});

// Keep process alive
server.on('error', (err) => {
  console.error('Server error:', err);
  process.exit(1);
});

export default app;
