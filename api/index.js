// Vercel Serverless API Entry Point
import express from 'express';
import serverless from 'serverless-http';
import cors from 'cors';
import { initDatabase } from '../server/database.js';

// Import routes
import examRoutes from '../server/routes/exam.js';
import questionRoutes from '../server/routes/question.js';
import categoryRoutes from '../server/routes/category.js';
import questionBankRoutes from '../server/routes/question-bank.js';
import exportRoutes from '../server/routes/export.js';

const app = express();

// Initialize database before handling requests
let dbInitialized = false;

async function ensureDbInit(req, res, next) {
  if (!dbInitialized) {
    await initDatabase();
    dbInitialized = true;
  }
  next();
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(ensureDbInit);

// Routes
app.use('/api/exams', examRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/question-bank', questionBankRoutes);
app.use('/api/export', exportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ success: false, message: err.message });
});

export const handler = serverless(app);
