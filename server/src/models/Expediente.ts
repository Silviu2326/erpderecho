import mongoose, { Schema, Document } from 'mongoose';

export enum ExpedienteTipo {
  CIVIL = 'CIVIL',
  PENAL = 'PENAL',
  LABORAL = 'LABORAL',
  ADMINISTRATIVO = 'ADMINISTRATIVO',
  MERCANTIL = 'MERCANTIL',
  FAMILIA = 'FAMILIA',
}

export enum ExpedienteEstado {
  ABIERTO = 'ABIERTO',
  EN_CURSO = 'EN_CURSO',
  SUSPENDIDO = 'SUSPENDIDO',
  CERRADO = 'CERRADO',
  ARCHIVADO = 'ARCHIVADO',
}

export interface IExpediente extends Document {
  numero: string;
  titulo: string;
  descripcion?: string;
  tipo: ExpedienteTipo;
  estado: ExpedienteEstado;
  cliente: mongoose.Types.ObjectId;
  abogadoResponsable: mongoose.Types.ObjectId;
  colaboradores: mongoose.Types.ObjectId[];
  fechaApertura: Date;
  fechaCierre?: Date;
  juzgado?: string;
  numProcedimiento?: string;
  materiaEspecifica?: string;
  cuantia?: number;
  observaciones?: string;
  createdAt: Date;
  updatedAt: Date;
}

const expedienteSchema = new Schema<IExpediente>(
  {
    numero: {
      type: String,
      required: [true, 'El número de expediente es obligatorio'],
      unique: true,
      trim: true,
    },
    titulo: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
    },
    descripcion: {
      type: String,
      trim: true,
    },
    tipo: {
      type: String,
      enum: Object.values(ExpedienteTipo),
      required: [true, 'El tipo de expediente es obligatorio'],
    },
    estado: {
      type: String,
      enum: Object.values(ExpedienteEstado),
      default: ExpedienteEstado.ABIERTO,
    },
    cliente: {
      type: Schema.Types.ObjectId,
      ref: 'Cliente',
      required: [true, 'El cliente es obligatorio'],
    },
    abogadoResponsable: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El abogado responsable es obligatorio'],
    },
    colaboradores: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    fechaApertura: {
      type: Date,
      default: Date.now,
    },
    fechaCierre: {
      type: Date,
    },
    juzgado: {
      type: String,
      trim: true,
    },
    numProcedimiento: {
      type: String,
      trim: true,
    },
    materiaEspecifica: {
      type: String,
      trim: true,
    },
    cuantia: {
      type: Number,
      min: 0,
    },
    observaciones: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
expedienteSchema.index({ numero: 1 });
expedienteSchema.index({ cliente: 1 });
expedienteSchema.index({ abogadoResponsable: 1 });
expedienteSchema.index({ estado: 1 });
expedienteSchema.index({ tipo: 1 });

// Elasticsearch hooks
expedienteSchema.post('save', async function () {
  try {
    const { searchService } = await import('../services/search.service');
    await searchService.indexExpediente(this.toObject());
  } catch (error) {
    // Graceful degradation - don't fail document save if ES fails
    const logger = (await import('../utils/logger.util')).default;
    logger.error('Failed to index expediente in Elasticsearch', error);
  }
});

expedienteSchema.post('remove', async function () {
  try {
    const { searchService } = await import('../services/search.service');
    const { EXPEDIENTE_INDEX } = await import('../config/elasticsearch.config');
    await searchService.deleteFromIndex(this._id.toString(), EXPEDIENTE_INDEX);
  } catch (error) {
    const logger = (await import('../utils/logger.util')).default;
    logger.error('Failed to delete expediente from Elasticsearch', error);
  }
});

export const Expediente = mongoose.model<IExpediente>('Expediente', expedienteSchema);
