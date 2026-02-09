import mongoose, { Schema, Document } from 'mongoose';

export enum SignerStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  SIGNED = 'signed',
  DECLINED = 'declined',
}

export enum EnvelopeStatus {
  CREATED = 'created',
  SENT = 'sent',
  DELIVERED = 'delivered',
  COMPLETED = 'completed',
  DECLINED = 'declined',
  VOIDED = 'voided',
}

export enum SignatureProvider {
  DOCUSIGN = 'docusign',
  VIAFIRMA = 'viafirma',
  FIRMA_PROFESIONAL = 'firma-profesional',
}

export interface ISigner {
  nombre: string;
  email: string;
  order: number;
  status: SignerStatus;
  signedAt?: Date;
  ipAddress?: string;
  declineReason?: string;
}

export interface ISignatureEnvelope extends Document {
  envelopeId: string;
  documentoId: mongoose.Types.ObjectId;
  expedienteId: mongoose.Types.ObjectId;
  signers: ISigner[];
  status: EnvelopeStatus;
  provider: SignatureProvider;
  createdBy: mongoose.Types.ObjectId;
  sentAt?: Date;
  completedAt?: Date;
  voidReason?: string;
  auditTrail?: string;
  createdAt: Date;
  updatedAt: Date;
}

const signerSchema = new Schema<ISigner>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del firmante es obligatorio'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email del firmante es obligatorio'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email inválido'],
    },
    order: {
      type: Number,
      required: [true, 'El orden de firma es obligatorio'],
      min: 1,
    },
    status: {
      type: String,
      enum: Object.values(SignerStatus),
      default: SignerStatus.SENT,
    },
    signedAt: {
      type: Date,
    },
    ipAddress: {
      type: String,
    },
    declineReason: {
      type: String,
    },
  },
  { _id: false }
);

const signatureEnvelopeSchema = new Schema<ISignatureEnvelope>(
  {
    envelopeId: {
      type: String,
      required: [true, 'El ID del envelope es obligatorio'],
      unique: true,
    },
    documentoId: {
      type: Schema.Types.ObjectId,
      ref: 'Documento',
      required: [true, 'El documento es obligatorio'],
    },
    expedienteId: {
      type: Schema.Types.ObjectId,
      ref: 'Expediente',
      required: [true, 'El expediente es obligatorio'],
    },
    signers: {
      type: [signerSchema],
      required: [true, 'Debe haber al menos un firmante'],
      validate: {
        validator: (signers: ISigner[]) => signers.length > 0,
        message: 'Debe haber al menos un firmante',
      },
    },
    status: {
      type: String,
      enum: Object.values(EnvelopeStatus),
      default: EnvelopeStatus.CREATED,
    },
    provider: {
      type: String,
      enum: Object.values(SignatureProvider),
      default: SignatureProvider.DOCUSIGN,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El creador es obligatorio'],
    },
    sentAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    voidReason: {
      type: String,
    },
    auditTrail: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
signatureEnvelopeSchema.index({ envelopeId: 1 });
signatureEnvelopeSchema.index({ documentoId: 1 });
signatureEnvelopeSchema.index({ expedienteId: 1 });
signatureEnvelopeSchema.index({ status: 1 });

export const SignatureEnvelope = mongoose.model<ISignatureEnvelope>(
  'SignatureEnvelope',
  signatureEnvelopeSchema
);
