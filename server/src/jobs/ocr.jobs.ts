import { Documento, OCRStatus } from '../models/Documento';
import { ocrService } from '../services/ocr.service';
import logger from '../utils/logger.util';

let ocrJobInterval: NodeJS.Timeout | null = null;

/**
 * OCR job: Process pending documents every 5 minutes
 */
async function processOCRJob(): Promise<void> {
  try {
    logger.info('Starting OCR job...');

    // Find pending documents
    const pendingDocuments = await Documento.find({
      ocrStatus: OCRStatus.PENDING,
      eliminado: false,
      tipo: { $in: ['pdf', 'jpg', 'jpeg', 'png'] },
    })
      .limit(10)
      .select('_id');

    if (pendingDocuments.length === 0) {
      logger.info('No pending OCR documents');
      return;
    }

    logger.info(`Found ${pendingDocuments.length} documents pending OCR`);

    // Queue documents for OCR
    for (const doc of pendingDocuments) {
      await ocrService.queueOCRJob(doc._id.toString());
    }

    // Process queue
    await ocrService.processQueue();

    logger.info('OCR job completed');
  } catch (error) {
    logger.error('OCR job failed:', error);
  }
}

/**
 * Start OCR cron job (runs every 5 minutes)
 */
export function startOCRJob(): void {
  if (ocrJobInterval) {
    logger.warn('OCR job already running');
    return;
  }

  logger.info('Starting OCR cron job (every 5 minutes)');

  // Run immediately
  processOCRJob();

  // Then run every 5 minutes
  ocrJobInterval = setInterval(processOCRJob, 5 * 60 * 1000);
}

/**
 * Stop OCR cron job
 */
export function stopOCRJob(): void {
  if (ocrJobInterval) {
    clearInterval(ocrJobInterval);
    ocrJobInterval = null;
    logger.info('OCR cron job stopped');
  }
}
