import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import connectDB from './config/database';
import { initStorage } from './config/storage.config';
import { initElasticsearch, isElasticsearchAvailable } from './config/elasticsearch.config';
import { searchService } from './services/search.service';
import { startOCRJob } from './jobs/ocr.jobs';
import env from './config/env';
import logger from './utils/logger.util';

// Import routes
import documentosRoutes from './routes/documentos.routes';
import searchRoutes from './routes/search.routes';
import signaturesRoutes from './routes/signatures.routes';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: 'Demasiadas solicitudes desde esta IP, por favor intente más tarde',
});
app.use('/api', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// API Routes
app.use('/api/documentos', documentosRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/signatures', signaturesRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.path,
  });
});

// Error handler
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled error:', error);

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor',
    ...(env.NODE_ENV === 'development' && { stack: error.stack }),
  });
});

// Initialize and start server
async function start() {
  try {
    // Connect to MongoDB
    await connectDB();
    logger.info('✓ MongoDB connected');

    // Initialize MinIO/S3
    try {
      await initStorage();
      logger.info('✓ Storage connected');
    } catch (error) {
      logger.error('✗ Storage connection failed:', error);
      logger.warn('Server will continue without storage features');
    }

    // Initialize Elasticsearch
    try {
      await initElasticsearch();
      logger.info('✓ Elasticsearch connected');
    } catch (error) {
      logger.error('✗ Elasticsearch connection failed:', error);
      logger.warn('Server will continue without search features');
      searchService.setAvailable(false);
    }

    // Start OCR background job
    try {
      startOCRJob();
      logger.info('✓ OCR job started');
    } catch (error) {
      logger.error('✗ OCR job failed to start:', error);
    }

    // Start Express server
    const PORT = env.PORT;
    app.listen(PORT, () => {
      logger.info(`\n🚀 LexERP Server running on port ${PORT}`);
      logger.info(`📍 Environment: ${env.NODE_ENV}`);
      logger.info(`📍 CORS Origin: ${env.CORS_ORIGIN}`);
      logger.info(`\n✅ Phase 6 - Advanced Features Active:`);
      logger.info(`   • Document Storage (MinIO/S3)`);
      logger.info(`   • Document Encryption (AES-256-GCM)`);
      logger.info(`   • Full-text Search (Elasticsearch)`);
      logger.info(`   • OCR Processing (Tesseract.js)`);
      logger.info(`   • Electronic Signatures (DocuSign)`);
      logger.info(`\n📖 API Documentation: http://localhost:${PORT}/api/docs`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Start the server
start();

export default app;
