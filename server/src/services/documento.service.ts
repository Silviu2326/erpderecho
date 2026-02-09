import { Documento, IDocumento, OCRStatus } from '../models/Documento';
import { Expediente } from '../models/Expediente';
import { storageService } from './storage.service';
import { encryptFile, decryptFile, generateFileHash } from '../utils/encryption.util';
import { generateStorageKey, getFileExtension } from '../utils/file.util';
import { Permission } from '../models/User';
import logger from '../utils/logger.util';

export interface UploadDocumentoDto {
  expedienteId: string;
  nombre: string;
  tipoDocumento?: string;
  descripcion?: string;
  etiquetas?: string[];
  encriptar?: boolean;
}

export interface DocumentoResponseDto {
  id: string;
  nombre: string;
  tipo: string;
  tamano: number;
  fechaSubida: Date;
  autor: {
    id: string;
    nombre: string;
  };
  encriptado: boolean;
  etiquetas: string[];
  expediente: string;
  firmado: boolean;
  ocrStatus: string;
}

class DocumentoService {
  /**
   * Upload documento to storage with optional encryption
   */
  async uploadDocumento(
    file: Express.Multer.File,
    dto: UploadDocumentoDto,
    userId: string
  ): Promise<DocumentoResponseDto> {
    try {
      // Validate expediente exists and user has permission
      const expediente = await Expediente.findById(dto.expedienteId);
      if (!expediente) {
        throw new Error('Expediente no encontrado');
      }

      // Prepare file buffer
      let fileBuffer = file.buffer;
      let iv: string | undefined;
      let authTag: string | undefined;

      // Encrypt if requested
      if (dto.encriptar) {
        const encrypted = encryptFile(fileBuffer);
        fileBuffer = encrypted.encryptedBuffer;
        iv = encrypted.iv;
        authTag = encrypted.authTag;
      }

      // Generate storage key
      const storageKey = generateStorageKey(dto.expedienteId, file.originalname);

      // Calculate file hash (before encryption for verification)
      const hash = generateFileHash(file.buffer);

      // Upload to storage
      await storageService.uploadFile(fileBuffer, storageKey, {
        contentType: file.mimetype,
        size: fileBuffer.length,
        uploadedBy: userId,
        expedienteId: dto.expedienteId,
      });

      // Create documento in database
      const documento = await Documento.create({
        nombre: dto.nombre || file.originalname,
        tipo: getFileExtension(file.originalname),
        tipoDocumento: dto.tipoDocumento || 'OTRO',
        descripcion: dto.descripcion,
        expediente: dto.expedienteId,
        autor: userId,
        storageKey,
        tamano: file.size,
        hashArchivo: hash,
        encriptado: dto.encriptar || false,
        iv,
        authTag,
        etiquetas: dto.etiquetas || [],
        ocrStatus: ['pdf', 'jpg', 'jpeg', 'png'].includes(getFileExtension(file.originalname))
          ? OCRStatus.PENDING
          : OCRStatus.COMPLETED,
      });

      // Queue for OCR if applicable
      const fileExt = getFileExtension(file.originalname);
      if (['pdf', 'jpg', 'jpeg', 'png'].includes(fileExt)) {
        const { ocrService } = await import('./ocr.service');
        await ocrService.queueOCRJob(documento._id.toString());
      }

      logger.info(`Documento uploaded: ${documento._id} by user ${userId}`);

      return this.toResponseDto(await documento.populate('autor', 'nombre apellidos'));
    } catch (error: any) {
      logger.error('Failed to upload documento:', error);
      throw new Error(`Error al subir documento: ${error.message}`);
    }
  }

  /**
   * Download documento with decryption if needed
   */
  async downloadDocumento(documentoId: string, userId: string): Promise<{
    buffer: Buffer;
    filename: string;
    contentType: string;
  }> {
    try {
      // Find documento with encryption fields
      const documento = await Documento.findById(documentoId)
        .select('+iv +authTag')
        .populate('expediente');

      if (!documento || documento.eliminado) {
        throw new Error('Documento no encontrado');
      }

      // Download from storage
      let buffer = await storageService.downloadFile(documento.storageKey);

      // Decrypt if encrypted
      if (documento.encriptado) {
        if (!documento.iv || !documento.authTag) {
          throw new Error('Datos de encriptación no encontrados');
        }
        buffer = decryptFile(buffer, documento.iv, documento.authTag);
      }

      // Verify integrity
      const hash = generateFileHash(buffer);
      if (hash !== documento.hashArchivo) {
        logger.error(`Hash mismatch for documento ${documentoId}`);
        throw new Error('Error de integridad del archivo');
      }

      logger.info(`Documento downloaded: ${documentoId} by user ${userId}`);

      return {
        buffer,
        filename: documento.nombre,
        contentType: `application/${documento.tipo}`,
      };
    } catch (error: any) {
      logger.error('Failed to download documento:', error);
      throw new Error(`Error al descargar documento: ${error.message}`);
    }
  }

  /**
   * Delete documento (soft delete)
   */
  async deleteDocumento(documentoId: string, userId: string): Promise<void> {
    try {
      const documento = await Documento.findById(documentoId);

      if (!documento || documento.eliminado) {
        throw new Error('Documento no encontrado');
      }

      // Soft delete in database
      documento.eliminado = true;
      await documento.save();

      // Delete from storage (optional - could keep for recovery)
      try {
        await storageService.deleteFile(documento.storageKey);
      } catch (error) {
        logger.warn(`Failed to delete file from storage: ${documento.storageKey}`, error);
      }

      logger.info(`Documento deleted: ${documentoId} by user ${userId}`);
    } catch (error: any) {
      logger.error('Failed to delete documento:', error);
      throw new Error(`Error al eliminar documento: ${error.message}`);
    }
  }

  /**
   * List documentos by expediente
   */
  async listDocumentosByExpediente(
    expedienteId: string,
    userId: string
  ): Promise<DocumentoResponseDto[]> {
    try {
      const documentos = await Documento.find({
        expediente: expedienteId,
        eliminado: false,
      })
        .populate('autor', 'nombre apellidos')
        .sort({ fechaSubida: -1 });

      return documentos.map((doc) => this.toResponseDto(doc));
    } catch (error: any) {
      logger.error('Failed to list documentos:', error);
      throw new Error(`Error al listar documentos: ${error.message}`);
    }
  }

  /**
   * Update documento metadata
   */
  async updateMetadata(
    documentoId: string,
    updates: {
      nombre?: string;
      descripcion?: string;
      etiquetas?: string[];
      tipoDocumento?: string;
    },
    userId: string
  ): Promise<DocumentoResponseDto> {
    try {
      const documento = await Documento.findById(documentoId);

      if (!documento || documento.eliminado) {
        throw new Error('Documento no encontrado');
      }

      if (updates.nombre) documento.nombre = updates.nombre;
      if (updates.descripcion) documento.descripcion = updates.descripcion;
      if (updates.etiquetas) documento.etiquetas = updates.etiquetas;
      if (updates.tipoDocumento) documento.tipoDocumento = updates.tipoDocumento as any;

      await documento.save();

      logger.info(`Documento metadata updated: ${documentoId} by user ${userId}`);

      return this.toResponseDto(await documento.populate('autor', 'nombre apellidos'));
    } catch (error: any) {
      logger.error('Failed to update metadata:', error);
      throw new Error(`Error al actualizar metadata: ${error.message}`);
    }
  }

  /**
   * Encrypt existing unencrypted document
   */
  async encryptExistingDocument(documentoId: string): Promise<void> {
    try {
      const documento = await Documento.findById(documentoId).select('+iv +authTag');

      if (!documento || documento.eliminado) {
        throw new Error('Documento no encontrado');
      }

      if (documento.encriptado) {
        throw new Error('El documento ya está encriptado');
      }

      // Download original file
      const buffer = await storageService.downloadFile(documento.storageKey);

      // Encrypt
      const encrypted = encryptFile(buffer);

      // Upload encrypted version
      await storageService.uploadFile(encrypted.encryptedBuffer, documento.storageKey, {
        contentType: `application/${documento.tipo}`,
        size: encrypted.encryptedBuffer.length,
      });

      // Update documento
      documento.encriptado = true;
      documento.iv = encrypted.iv;
      documento.authTag = encrypted.authTag;
      await documento.save();

      logger.info(`Documento encrypted: ${documentoId}`);
    } catch (error: any) {
      logger.error('Failed to encrypt documento:', error);
      throw new Error(`Error al encriptar documento: ${error.message}`);
    }
  }

  /**
   * Get extracted text from OCR
   */
  async getExtractedText(documentoId: string): Promise<string | null> {
    try {
      const documento = await Documento.findById(documentoId);

      if (!documento || documento.eliminado) {
        throw new Error('Documento no encontrado');
      }

      return documento.contenidoExtraido || null;
    } catch (error: any) {
      logger.error('Failed to get extracted text:', error);
      throw new Error(`Error al obtener texto extraído: ${error.message}`);
    }
  }

  /**
   * Convert documento to response DTO
   */
  private toResponseDto(documento: IDocumento): DocumentoResponseDto {
    return {
      id: documento._id.toString(),
      nombre: documento.nombre,
      tipo: documento.tipo,
      tamano: documento.tamano,
      fechaSubida: documento.fechaSubida,
      autor: {
        id: (documento.autor as any)._id?.toString() || documento.autor.toString(),
        nombre: (documento.autor as any).nombre
          ? `${(documento.autor as any).nombre} ${(documento.autor as any).apellidos || ''}`
          : 'Usuario',
      },
      encriptado: documento.encriptado,
      etiquetas: documento.etiquetas,
      expediente: documento.expediente.toString(),
      firmado: documento.firmado,
      ocrStatus: documento.ocrStatus,
    };
  }
}

export const documentoService = new DocumentoService();
