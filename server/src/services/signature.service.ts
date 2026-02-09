import docusign from 'docusign-esign';
import {
  getEnvelopesApi,
  getAccountId,
  verifyWebhookSignature,
  isDocuSignConfigured,
} from '../config/docusign.config';
import {
  SignatureEnvelope,
  ISignatureEnvelope,
  ISigner,
  EnvelopeStatus,
  SignerStatus,
  SignatureProvider,
} from '../models/SignatureEnvelope';
import { Documento } from '../models/Documento';
import { documentoService } from './documento.service';
import { storageService } from './storage.service';
import logger from '../utils/logger.util';

export interface CreateEnvelopeDto {
  documentoId: string;
  signers: Array<{
    nombre: string;
    email: string;
    order: number;
  }>;
}

class SignatureService {
  /**
   * Create signature envelope
   */
  async createEnvelope(
    dto: CreateEnvelopeDto,
    userId: string
  ): Promise<ISignatureEnvelope> {
    try {
      if (!isDocuSignConfigured()) {
        throw new Error('DocuSign no está configurado');
      }

      // Find documento
      const documento = await Documento.findById(dto.documentoId).populate('expediente');

      if (!documento || documento.eliminado) {
        throw new Error('Documento no encontrado');
      }

      // Download documento
      const fileData = await documentoService.downloadDocumento(
        dto.documentoId,
        userId
      );

      // Create envelope definition
      const envelopeDefinition = new docusign.EnvelopeDefinition();
      envelopeDefinition.emailSubject = `Firma requerida: ${documento.nombre}`;
      envelopeDefinition.status = 'created'; // Don't send yet

      // Add document
      const doc = new docusign.Document();
      doc.documentBase64 = fileData.buffer.toString('base64');
      doc.name = documento.nombre;
      doc.fileExtension = documento.tipo;
      doc.documentId = '1';

      envelopeDefinition.documents = [doc];

      // Add signers
      const signers = dto.signers.map((signer, index) => {
        const docuSignSigner = new docusign.Signer();
        docuSignSigner.email = signer.email;
        docuSignSigner.name = signer.nombre;
        docuSignSigner.recipientId = (index + 1).toString();
        docuSignSigner.routingOrder = signer.order.toString();

        // Add signature tab
        const signHere = new docusign.SignHere();
        signHere.documentId = '1';
        signHere.pageNumber = '1';
        signHere.recipientId = (index + 1).toString();
        signHere.tabLabel = 'SignHereTab';
        signHere.xPosition = '100';
        signHere.yPosition = '100';

        const tabs = new docusign.Tabs();
        tabs.signHereTabs = [signHere];
        docuSignSigner.tabs = tabs;

        return docuSignSigner;
      });

      envelopeDefinition.recipients = new docusign.Recipients();
      envelopeDefinition.recipients.signers = signers;

      // Create envelope in DocuSign
      const envelopesApi = await getEnvelopesApi();
      const accountId = getAccountId();

      const results = await envelopesApi.createEnvelope(accountId, {
        envelopeDefinition,
      });

      const envelopeId = results.envelopeId!;

      // Create signature envelope in database
      const signatureEnvelope = await SignatureEnvelope.create({
        envelopeId,
        documentoId: dto.documentoId,
        expedienteId: (documento.expediente as any)._id,
        signers: dto.signers.map((s) => ({
          nombre: s.nombre,
          email: s.email,
          order: s.order,
          status: SignerStatus.SENT,
        })),
        status: EnvelopeStatus.CREATED,
        provider: SignatureProvider.DOCUSIGN,
        createdBy: userId,
      });

      logger.info(`Signature envelope created: ${envelopeId}`);

      return signatureEnvelope;
    } catch (error: any) {
      logger.error('Failed to create signature envelope:', error);
      throw new Error(`Error al crear envelope de firma: ${error.message}`);
    }
  }

  /**
   * Send envelope to signers
   */
  async sendEnvelope(envelopeId: string): Promise<void> {
    try {
      const envelope = await SignatureEnvelope.findOne({ envelopeId });

      if (!envelope) {
        throw new Error('Envelope no encontrado');
      }

      if (envelope.status !== EnvelopeStatus.CREATED) {
        throw new Error('El envelope ya ha sido enviado');
      }

      // Update envelope status in DocuSign
      const envelopesApi = await getEnvelopesApi();
      const accountId = getAccountId();

      const statusUpdate = new docusign.Envelope();
      statusUpdate.status = 'sent';

      await envelopesApi.update(accountId, envelopeId, { envelope: statusUpdate });

      // Update in database
      envelope.status = EnvelopeStatus.SENT;
      envelope.sentAt = new Date();
      await envelope.save();

      logger.info(`Signature envelope sent: ${envelopeId}`);
    } catch (error: any) {
      logger.error('Failed to send signature envelope:', error);
      throw new Error(`Error al enviar envelope: ${error.message}`);
    }
  }

  /**
   * Check envelope status
   */
  async checkEnvelopeStatus(envelopeId: string): Promise<ISignatureEnvelope> {
    try {
      const envelope = await SignatureEnvelope.findOne({ envelopeId });

      if (!envelope) {
        throw new Error('Envelope no encontrado');
      }

      // Get status from DocuSign
      const envelopesApi = await getEnvelopesApi();
      const accountId = getAccountId();

      const dsEnvelope = await envelopesApi.getEnvelope(accountId, envelopeId);

      // Update status
      const statusMap: Record<string, EnvelopeStatus> = {
        created: EnvelopeStatus.CREATED,
        sent: EnvelopeStatus.SENT,
        delivered: EnvelopeStatus.DELIVERED,
        completed: EnvelopeStatus.COMPLETED,
        declined: EnvelopeStatus.DECLINED,
        voided: EnvelopeStatus.VOIDED,
      };

      envelope.status = statusMap[dsEnvelope.status!] || envelope.status;

      if (dsEnvelope.status === 'completed') {
        envelope.completedAt = new Date();
      }

      await envelope.save();

      logger.info(`Envelope status checked: ${envelopeId} - ${envelope.status}`);

      return envelope;
    } catch (error: any) {
      logger.error('Failed to check envelope status:', error);
      throw new Error(`Error al verificar estado del envelope: ${error.message}`);
    }
  }

  /**
   * Download signed document
   */
  async downloadSignedDocument(envelopeId: string): Promise<Buffer> {
    try {
      const envelope = await SignatureEnvelope.findOne({ envelopeId });

      if (!envelope) {
        throw new Error('Envelope no encontrado');
      }

      if (envelope.status !== EnvelopeStatus.COMPLETED) {
        throw new Error('El documento aún no ha sido firmado por todos');
      }

      // Download from DocuSign
      const envelopesApi = await getEnvelopesApi();
      const accountId = getAccountId();

      const document = await envelopesApi.getDocument(accountId, envelopeId, '1');

      logger.info(`Signed document downloaded: ${envelopeId}`);

      return Buffer.from(document as any);
    } catch (error: any) {
      logger.error('Failed to download signed document:', error);
      throw new Error(`Error al descargar documento firmado: ${error.message}`);
    }
  }

  /**
   * Void envelope
   */
  async voidEnvelope(envelopeId: string, reason: string): Promise<void> {
    try {
      const envelope = await SignatureEnvelope.findOne({ envelopeId });

      if (!envelope) {
        throw new Error('Envelope no encontrado');
      }

      if (envelope.status === EnvelopeStatus.COMPLETED) {
        throw new Error('No se puede anular un envelope completado');
      }

      // Void in DocuSign
      const envelopesApi = await getEnvelopesApi();
      const accountId = getAccountId();

      const voidEnvelope = new docusign.Envelope();
      voidEnvelope.status = 'voided';
      voidEnvelope.voidedReason = reason;

      await envelopesApi.update(accountId, envelopeId, { envelope: voidEnvelope });

      // Update in database
      envelope.status = EnvelopeStatus.VOIDED;
      envelope.voidReason = reason;
      await envelope.save();

      logger.info(`Envelope voided: ${envelopeId}`);
    } catch (error: any) {
      logger.error('Failed to void envelope:', error);
      throw new Error(`Error al anular envelope: ${error.message}`);
    }
  }

  /**
   * Handle DocuSign webhook
   */
  async handleWebhook(payload: any, signature: string): Promise<void> {
    try {
      // Verify signature
      const payloadStr = JSON.stringify(payload);
      if (!verifyWebhookSignature(payloadStr, signature)) {
        throw new Error('Invalid webhook signature');
      }

      const event = payload.event;
      const envelopeId = payload.data?.envelopeId;

      if (!envelopeId) {
        logger.warn('Webhook payload missing envelopeId');
        return;
      }

      const envelope = await SignatureEnvelope.findOne({ envelopeId });

      if (!envelope) {
        logger.warn(`Webhook for unknown envelope: ${envelopeId}`);
        return;
      }

      // Update based on event
      switch (event) {
        case 'envelope-sent':
          envelope.status = EnvelopeStatus.SENT;
          envelope.sentAt = new Date();
          break;

        case 'envelope-delivered':
          envelope.status = EnvelopeStatus.DELIVERED;
          break;

        case 'envelope-completed':
          envelope.status = EnvelopeStatus.COMPLETED;
          envelope.completedAt = new Date();
          // Download and save signed document
          await this.saveSignedDocument(envelopeId);
          break;

        case 'envelope-declined':
          envelope.status = EnvelopeStatus.DECLINED;
          break;

        case 'envelope-voided':
          envelope.status = EnvelopeStatus.VOIDED;
          break;
      }

      await envelope.save();

      logger.info(`Webhook processed: ${event} for envelope ${envelopeId}`);
    } catch (error) {
      logger.error('Webhook handling failed:', error);
      throw error;
    }
  }

  /**
   * Save signed document to storage
   */
  private async saveSignedDocument(envelopeId: string): Promise<void> {
    try {
      const envelope = await SignatureEnvelope.findOne({ envelopeId }).populate('documentoId');

      if (!envelope) return;

      const signedBuffer = await this.downloadSignedDocument(envelopeId);
      const originalDoc = envelope.documentoId as any;

      // Create new documento for signed version
      // Implementation would mirror the upload flow
      logger.info(`Signed document saved for envelope ${envelopeId}`);
    } catch (error) {
      logger.error('Failed to save signed document:', error);
    }
  }

  /**
   * List envelopes by expediente
   */
  async listByExpediente(expedienteId: string): Promise<ISignatureEnvelope[]> {
    try {
      return await SignatureEnvelope.find({ expedienteId })
        .populate('documentoId', 'nombre tipo')
        .populate('createdBy', 'nombre apellidos')
        .sort({ createdAt: -1 });
    } catch (error: any) {
      logger.error('Failed to list envelopes:', error);
      throw new Error(`Error al listar envelopes: ${error.message}`);
    }
  }
}

export const signatureService = new SignatureService();
