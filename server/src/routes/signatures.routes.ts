import { Router } from 'express';
import { signaturesController } from '../controllers/signatures.controller';
import { authenticate, requirePermission, requireRole } from '../middleware/auth.middleware';
import { Permission, UserRole } from '../models/User';

const router = Router();

// Webhook endpoint (no authentication - verified by signature)
router.post('/webhook', signaturesController.handleWebhook.bind(signaturesController));

// All other routes require authentication
router.use(authenticate);

// Request signature
router.post(
  '/request',
  requirePermission(Permission.SIGNATURE_REQUEST),
  signaturesController.requestSignature.bind(signaturesController)
);

// Get envelope status
router.get(
  '/:envelopeId/status',
  requirePermission(Permission.SIGNATURE_REQUEST),
  signaturesController.getStatus.bind(signaturesController)
);

// Download signed document
router.get(
  '/:envelopeId/download',
  requirePermission(Permission.SIGNATURE_REQUEST),
  signaturesController.downloadSigned.bind(signaturesController)
);

// Void envelope (socio/admin only)
router.post(
  '/:envelopeId/void',
  requirePermission(Permission.SIGNATURE_VOID),
  signaturesController.voidEnvelope.bind(signaturesController)
);

// List envelopes by expediente
router.get(
  '/expediente/:expedienteId',
  requirePermission(Permission.SIGNATURE_REQUEST),
  signaturesController.listByExpediente.bind(signaturesController)
);

export default router;
