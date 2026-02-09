import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { documentoService } from '../services/documento.service';
import { Documento } from '../models/Documento';
import logger from '../utils/logger.util';

export class DocumentosController {
  /**
   * Upload documento
   * POST /api/documentos/upload
   */
  async upload(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          message: 'No se proporcionó archivo',
        });
        return;
      }

      const { expedienteId, nombre, tipoDocumento, descripcion, etiquetas, encriptar } = req.body;

      if (!expedienteId) {
        res.status(400).json({
          success: false,
          message: 'El ID del expediente es obligatorio',
        });
        return;
      }

      const dto = {
        expedienteId,
        nombre: nombre || req.file.originalname,
        tipoDocumento,
        descripcion,
        etiquetas: etiquetas ? JSON.parse(etiquetas) : [],
        encriptar: encriptar === 'true' || encriptar === true,
      };

      const documento = await documentoService.uploadDocumento(
        req.file,
        dto,
        req.user!._id.toString()
      );

      res.status(201).json({
        success: true,
        data: documento,
      });
    } catch (error: any) {
      logger.error('Upload controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al subir documento',
      });
    }
  }

  /**
   * Download documento
   * GET /api/documentos/:id/download
   */
  async download(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await documentoService.downloadDocumento(id, req.user!._id.toString());

      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
      res.setHeader('Content-Type', result.contentType);
      res.send(result.buffer);
    } catch (error: any) {
      logger.error('Download controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al descargar documento',
      });
    }
  }

  /**
   * Get documento metadata
   * GET /api/documentos/:id
   */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const documento = await Documento.findById(id)
        .populate('autor', 'nombre apellidos')
        .populate('expediente', 'numero titulo');

      if (!documento || documento.eliminado) {
        res.status(404).json({
          success: false,
          message: 'Documento no encontrado',
        });
        return;
      }

      res.json({
        success: true,
        data: documento,
      });
    } catch (error: any) {
      logger.error('GetById controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener documento',
      });
    }
  }

  /**
   * Update documento metadata
   * PUT /api/documentos/:id
   */
  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { nombre, descripcion, etiquetas, tipoDocumento } = req.body;

      const documento = await documentoService.updateMetadata(
        id,
        { nombre, descripcion, etiquetas, tipoDocumento },
        req.user!._id.toString()
      );

      res.json({
        success: true,
        data: documento,
      });
    } catch (error: any) {
      logger.error('Update controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al actualizar documento',
      });
    }
  }

  /**
   * Delete documento
   * DELETE /api/documentos/:id
   */
  async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await documentoService.deleteDocumento(id, req.user!._id.toString());

      res.json({
        success: true,
        message: 'Documento eliminado correctamente',
      });
    } catch (error: any) {
      logger.error('Delete controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al eliminar documento',
      });
    }
  }

  /**
   * List documentos by expediente
   * GET /api/documentos/expediente/:expedienteId
   */
  async listByExpediente(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { expedienteId } = req.params;

      const documentos = await documentoService.listDocumentosByExpediente(
        expedienteId,
        req.user!._id.toString()
      );

      res.json({
        success: true,
        data: documentos,
      });
    } catch (error: any) {
      logger.error('ListByExpediente controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al listar documentos',
      });
    }
  }

  /**
   * Encrypt existing documento
   * POST /api/documentos/:id/encrypt
   */
  async encrypt(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await documentoService.encryptExistingDocument(id);

      res.json({
        success: true,
        message: 'Documento encriptado correctamente',
      });
    } catch (error: any) {
      logger.error('Encrypt controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al encriptar documento',
      });
    }
  }

  /**
   * Get extracted text from OCR
   * GET /api/documentos/:id/extracted-text
   */
  async getExtractedText(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const text = await documentoService.getExtractedText(id);

      res.json({
        success: true,
        data: { text },
      });
    } catch (error: any) {
      logger.error('GetExtractedText controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener texto extraído',
      });
    }
  }

  /**
   * Trigger OCR manually for a documento
   * POST /api/documentos/:id/ocr
   */
  async triggerOCR(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const { ocrService } = await import('../services/ocr.service');
      await ocrService.processDocumentOCR(id);

      res.json({
        success: true,
        message: 'OCR procesado correctamente',
      });
    } catch (error: any) {
      logger.error('TriggerOCR controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al procesar OCR',
      });
    }
  }
}

export const documentosController = new DocumentosController();
