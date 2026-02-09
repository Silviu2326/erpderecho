import { Router } from 'express';
import { documentosController } from '../controllers/documentos.controller';
import { authenticate, requirePermission } from '../middleware/auth.middleware';
import { uploadSingle, requireFile, handleUploadError } from '../middleware/upload.middleware';
import { Permission } from '../models/User';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Upload documento
router.post(
  '/upload',
  requirePermission(Permission.DOCUMENTO_CREATE),
  uploadSingle,
  handleUploadError,
  requireFile,
  documentosController.upload.bind(documentosController)
);

// Download documento
router.get(
  '/:id/download',
  requirePermission(Permission.DOCUMENTO_READ),
  documentosController.download.bind(documentosController)
);

// Get documento metadata
router.get(
  '/:id',
  requirePermission(Permission.DOCUMENTO_READ),
  documentosController.getById.bind(documentosController)
);

// Update documento metadata
router.put(
  '/:id',
  requirePermission(Permission.DOCUMENTO_UPDATE),
  documentosController.update.bind(documentosController)
);

// Delete documento
router.delete(
  '/:id',
  requirePermission(Permission.DOCUMENTO_DELETE),
  documentosController.delete.bind(documentosController)
);

// List documentos by expediente
router.get(
  '/expediente/:expedienteId',
  requirePermission(Permission.DOCUMENTO_READ),
  documentosController.listByExpediente.bind(documentosController)
);

// Encrypt existing documento (admin only)
router.post(
  '/:id/encrypt',
  requirePermission(Permission.DOCUMENTO_ENCRYPT),
  documentosController.encrypt.bind(documentosController)
);

// Get extracted text from OCR
router.get(
  '/:id/extracted-text',
  requirePermission(Permission.DOCUMENTO_READ),
  documentosController.getExtractedText.bind(documentosController)
);

// Trigger OCR manually (admin only)
router.post(
  '/:id/ocr',
  requirePermission(Permission.DOCUMENTO_ENCRYPT), // Reusing admin permission
  documentosController.triggerOCR.bind(documentosController)
);

export default router;
