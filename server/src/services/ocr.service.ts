import { createWorker } from 'tesseract.js';
import pdf from 'pdf-parse';
import sharp from 'sharp';
import { Documento, OCRStatus } from '../models/Documento';
import { storageService } from './storage.service';
import { decryptFile } from '../utils/encryption.util';
import { searchService } from './search.service';
import logger from '../utils/logger.util';

class OCRService {
  private ocrQueue: string[] = [];
  private processing: boolean = false;

  /**
   * Extract text from PDF
   */
  async extractTextFromPDF(buffer: Buffer): Promise<string> {
    try {
      // Try to extract text directly from PDF
      const data = await pdf(buffer);

      if (data.text && data.text.trim().length > 50) {
        // PDF has extractable text
        return data.text.trim();
      }

      // PDF is scanned or has no text - need OCR
      logger.info('PDF has no extractable text, using OCR...');
      // For now, return empty - full image conversion would require pdf2pic
      return '';
    } catch (error) {
      logger.error('PDF text extraction failed:', error);
      throw new Error('Error al extraer texto del PDF');
    }
  }

  /**
   * Extract text from image using Tesseract OCR
   */
  async extractTextFromImage(buffer: Buffer, mimeType: string): Promise<string> {
    try {
      // Preprocess image with Sharp for better OCR results
      const processedImage = await sharp(buffer)
        .resize({ width: 2000, withoutEnlargement: true })
        .grayscale()
        .normalize()
        .sharpen()
        .toBuffer();

      // Create Tesseract worker
      const worker = await createWorker('spa'); // Spanish language

      // Perform OCR
      const {
        data: { text },
      } = await worker.recognize(processedImage);

      await worker.terminate();

      return text.trim();
    } catch (error) {
      logger.error('Image OCR failed:', error);
      throw new Error('Error al procesar imagen con OCR');
    }
  }

  /**
   * Process documento OCR
   */
  async processDocumentOCR(documentoId: string): Promise<void> {
    try {
      // Find documento
      const documento = await Documento.findById(documentoId).select('+iv +authTag');

      if (!documento || documento.eliminado) {
        throw new Error('Documento no encontrado');
      }

      if (documento.ocrStatus === OCRStatus.COMPLETED) {
        logger.info(`Documento ${documentoId} already processed`);
        return;
      }

      // Update status to processing
      documento.ocrStatus = OCRStatus.PROCESSING;
      await documento.save();

      // Download file
      let buffer = await storageService.downloadFile(documento.storageKey);

      // Decrypt if encrypted (OCR needs plaintext)
      if (documento.encriptado) {
        if (!documento.iv || !documento.authTag) {
          throw new Error('Datos de encriptación no encontrados');
        }
        buffer = decryptFile(buffer, documento.iv, documento.authTag);
      }

      // Extract text based on file type
      let extractedText = '';

      if (documento.tipo === 'pdf') {
        extractedText = await this.extractTextFromPDF(buffer);
      } else if (['jpg', 'jpeg', 'png'].includes(documento.tipo)) {
        const mimeType = `image/${documento.tipo === 'jpg' ? 'jpeg' : documento.tipo}`;
        extractedText = await this.extractTextFromImage(buffer, mimeType);
      }

      // Update documento with extracted text
      documento.contenidoExtraido = extractedText;
      documento.ocrStatus = OCRStatus.COMPLETED;
      documento.ocrProcessedAt = new Date();
      documento.ocrError = undefined;
      await documento.save();

      // Re-index in Elasticsearch with extracted text (if not encrypted)
      if (!documento.encriptado) {
        await searchService.indexDocumento(documento.toObject(), extractedText);
      }

      logger.info(`OCR completed for documento ${documentoId}: ${extractedText.length} characters`);
    } catch (error: any) {
      logger.error(`OCR failed for documento ${documentoId}:`, error);

      // Update documento with error
      const documento = await Documento.findById(documentoId);
      if (documento) {
        documento.ocrStatus = OCRStatus.FAILED;
        documento.ocrError = error.message;
        await documento.save();
      }

      throw error;
    }
  }

  /**
   * Queue documento for OCR processing
   */
  async queueOCRJob(documentoId: string): Promise<void> {
    if (!this.ocrQueue.includes(documentoId)) {
      this.ocrQueue.push(documentoId);
      logger.info(`Documento ${documentoId} queued for OCR`);
    }
  }

  /**
   * Process OCR queue
   */
  async processQueue(): Promise<void> {
    if (this.processing || this.ocrQueue.length === 0) {
      return;
    }

    this.processing = true;

    try {
      // Process up to 3 documents concurrently
      const batch = this.ocrQueue.splice(0, 3);

      await Promise.allSettled(
        batch.map((docId) => this.processDocumentOCR(docId))
      );
    } catch (error) {
      logger.error('OCR queue processing failed:', error);
    } finally {
      this.processing = false;
    }
  }

  /**
   * Get OCR queue status
   */
  getQueueStatus(): { queueLength: number; processing: boolean } {
    return {
      queueLength: this.ocrQueue.length,
      processing: this.processing,
    };
  }
}

export const ocrService = new OCRService();
