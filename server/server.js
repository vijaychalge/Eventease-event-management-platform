import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import { connectDB, isMongoConnected } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import packageRoutes from './routes/packageRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import seedRoutes from './routes/seedRoutes.js';
import { errorHandler } from './middleware/error.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const PORT = process.env.PORT || 3000;;

async function startServer() {
  // Connect Database
  await connectDB();

  const app = express();

  // Security Middleware
  app.use(
    helmet({
      contentSecurityPolicy: false, // Allows flexible external images (Unsplash, etc.) and inline assets
      crossOriginEmbedderPolicy: false,
    })
  );

  // CORS Middleware
  const allowedOrigin = process.env.CLIENT_URL || '*';
  app.use(
    cors({
      origin: allowedOrigin === '*' ? true : allowedOrigin,
      credentials: true,
    })
  );

  // Request Body Parser
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'healthy',
      service: 'EventEase API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      database: isMongoConnected() ? 'MongoDB Connected' : 'In-Memory Store Active',
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/packages', packageRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/testimonials', testimonialRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/stats', statsRoutes);
  app.use('/api/seed', seedRoutes);

  // Central Error Handler for API
  app.use(errorHandler);

  // Client Frontend Serving (Vite in Dev mode, Static in Prod)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      root: rootDir,
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(rootDir, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✨ EventEase Server running on http://localhost:${PORT}`);
    console.log(`🌐 Mode: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📦 Database: ${isMongoConnected() ? 'MongoDB Atlas' : 'In-Memory Store (Ready)'}`);
  });
}

startServer().catch((err) => {
  console.error('❌ Fatal Server Startup Error:', err);
});