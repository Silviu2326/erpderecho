import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { signatureService } from '../services/signature.service';
import logger from '../utils/logger.util';

export class SignaturesController {
  /**
   * Request signature
   * POST /api/signatures/request
   */
  async requestSignature(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { documentoId, signers } = req.body;

      if (!documentoId || !signers || !Array.isArray(signers)) {
        res.status(400).json({
          success: false,
          message: 'documentoId y signers son obligatorios',
        });
        return;
      }

      const envelope = await signatureService.createEnvelope(
        { documentoId, signers },
        req.user!._id.toString()
      );

      // Automatically send the envelope
      await signatureService.sendEnvelope(envelope.envelopeId);

      res.status(201).json({
        success: true,
        data: envelope,
      });
    } catch (error: any) {
      logger.error('Request signature controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al solicitar firma',
      });
    }
  }

  /**
   * Get envelope status
   * GET /api/signatures/:envelopeId/status
   */
  async getStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { envelopeId } = req.params;

      const envelope = await signatureService.checkEnvelopeStatus(envelopeId);

      res.json({
        success: true,
        data: envelope,
      });
    } catch (error: any) {
      logger.error('Get status controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener estado',
      });
    }
  }

  /**
   * Download signed document
   * GET /api/signatures/:envelopeId/download
   */
  async downloadSigned(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { envelopeId } = req.params;

      const buffer = await signatureService.downloadSignedDocument(envelopeId);

      res.setHeader('Content-Disposition', `attachment; filename="documento-firmado.pdf"`);
      res.setHeader('Content-Type', 'application/pdf');
      res.send(buffer);
    } catch (error: any) {
      logger.error('Download signed controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al descargar documento firmado',
      });
    }
  }

  /**
   * Void envelope
   * POST /api/signatures/:envelopeId/void
   */
  async voidEnvelope(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { envelopeId } = req.params;
      const { reason } = req.body;

      if (!reason) {
        res.status(400).json({
          success: false,
          message: 'El motivo de anulación es obligatorio',
        });
        return;
      }

      await signatureService.voidEnvelope(envelopeId, reason);

      res.json({
        success: true,
        message: 'Envelope anulado correctamente',
      });
    } catch (error: any) {
      logger.error('Void envelope controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al anular envelope',
      });
    }
  }

  /**
   * List envelopes by expediente
   * GET /api/signatures/expediente/:expedienteId
   */
  async listByExpediente(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { expedienteId } = req.params;

      const envelopes = await signatureService.listByExpediente(expedienteId);

      res.json({
        success: true,
        data: envelopes,
      });
    } catch (error: any) {
      logger.error('List envelopes controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al listar envelopes',
      });
    }
  }

  /**
   * DocuSign webhook handler
   * POST /api/signatures/webhook
   */
  async handleWebhook(req: AuthRequest, res: Response): Promise<void> {
    try {
      const signature = req.headers['x-docusign-signature-1'] as string;
      const payload = req.body;

      await signatureService.handleWebhook(payload, signature);

      res.status(200).json({ success: true });
    } catch (error: any) {
      logger.error('Webhook handler error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al procesar webhook',
      });
    }
  }
}

export const signaturesController = new SignaturesController();
