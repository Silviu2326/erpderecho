import mongoose, { Schema, Document } from 'mongoose';

export enum DocumentoTipo {
  CONTRATO = 'CONTRATO',
  ESCRITO = 'ESCRITO',
  SENTENCIA = 'SENTENCIA',
  FACTURA = 'FACTURA',
  PODER = 'PODER',
  OTRO = 'OTRO',
}

export enum OCRStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface IDocumento extends Document {
  nombre: string;
  tipo: string; // file extension (pdf, docx, etc.)
  tipoDocumento: DocumentoTipo;
  descripcion?: string;
  expediente: mongoose.Types.ObjectId;
  autor: mongoose.Types.ObjectId;
  storageKey: string;
  tamano: number;
  hashArchivo: string;
  encriptado: boolean;
  iv?: string;
  authTag?: string;
  etiquetas: string[];
  contenidoExtraido?: string;
  ocrStatus: OCRStatus;
  ocrError?: string;
  ocrProcessedAt?: Date;
  firmado: boolean;
  firmaEnvelopeId?: mongoose.Types.ObjectId;
  fechaFirma?: Date;
  documentoOriginalId?: mongoose.Types.ObjectId;
  eliminado: boolean;
  fechaSubida: Date;
  createdAt: Date;
  updatedAt: Date;
}

const documentoSchema = new Schema<IDocumento>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del documento es obligatorio'],
      trim: true,
    },
    tipo: {
      type: String,
      required: [true, 'El tipo de archivo es obligatorio'],
      lowercase: true,
    },
    tipoDocumento: {
      type: String,
      enum: Object.values(DocumentoTipo),
      default: DocumentoTipo.OTRO,
    },
    descripcion: {
      type: String,
      trim: true,
    },
    expediente: {
      type: Schema.Types.ObjectId,
      ref: 'Expediente',
      required: [true, 'El expediente es obligatorio'],
    },
    autor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El autor es obligatorio'],
    },
    storageKey: {
      type: String,
      required: [true, 'La clave de almacenamiento es obligatoria'],
    },
    tamano: {
      type: Number,
      required: [true, 'El tamaño del archivo es obligatorio'],
      min: 0,
    },
    hashArchivo: {
      type: String,
      required: [true, 'El hash del archivo es obligatorio'],
    },
    encriptado: {
      type: Boolean,
      default: false,
    },
    iv: {
      type: String,
      select: false, // Don't return by default for security
    },
    authTag: {
      type: String,
      select: false, // Don't return by default for security
    },
    etiquetas: {
      type: [String],
      default: [],
    },
    contenidoExtraido: {
      type: String,
    },
    ocrStatus: {
      type: String,
      enum: Object.values(OCRStatus),
      default: OCRStatus.PENDING,
    },
    ocrError: {
      type: String,
    },
    ocrProcessedAt: {
      type: Date,
    },
    firmado: {
      type: Boolean,
      default: false,
    },
    firmaEnvelopeId: {
      type: Schema.Types.ObjectId,
      ref: 'SignatureEnvelope',
    },
    fechaFirma: {
      type: Date,
    },
    documentoOriginalId: {
      type: Schema.Types.ObjectId,
      ref: 'Documento',
    },
    eliminado: {
      type: Boolean,
      default: false,
    },
    fechaSubida: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
documentoSchema.index({ expediente: 1, eliminado: 1 });
documentoSchema.index({ autor: 1 });
documentoSchema.index({ hashArchivo: 1 });
documentoSchema.index({ ocrStatus: 1 });
documentoSchema.index({ storageKey: 1 }, { unique: true });

// Elasticsearch hooks
documentoSchema.post('save', async function () {
  try {
    // Only index non-encrypted documents
    if (!this.encriptado) {
      const { searchService } = await import('../services/search.service');
      await searchService.indexDocumento(this.toObject(), this.contenidoExtraido);
    }
  } catch (error) {
    const logger = (await import('../utils/logger.util')).default;
    logger.error('Failed to index documento in Elasticsearch', error);
  }
});

documentoSchema.post('remove', async function () {
  try {
    const { searchService } = await import('../services/search.service');
    const { DOCUMENTO_INDEX } = await import('../config/elasticsearch.config');
    await searchService.deleteFromIndex(this._id.toString(), DOCUMENTO_INDEX);
  } catch (error) {
    const logger = (await import('../utils/logger.util')).default;
    logger.error('Failed to delete documento from Elasticsearch', error);
  }
});

export const Documento = mongoose.model<IDocumento>('Documento', documentoSchema);
