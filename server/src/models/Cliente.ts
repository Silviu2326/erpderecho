import mongoose, { Schema, Document } from 'mongoose';

export enum TipoCliente {
  PERSONA_FISICA = 'PERSONA_FISICA',
  PERSONA_JURIDICA = 'PERSONA_JURIDICA',
}

export interface ICliente extends Document {
  tipo: TipoCliente;
  nombre: string;
  apellidos?: string;
  nombreComercial?: string;
  nif: string;
  email: string;
  telefono: string;
  telefonoSecundario?: string;
  direccion: {
    calle: string;
    ciudad: string;
    provincia: string;
    codigoPostal: string;
    pais: string;
  };
  activo: boolean;
  observaciones?: string;
  createdAt: Date;
  updatedAt: Date;
}

const clienteSchema = new Schema<ICliente>(
  {
    tipo: {
      type: String,
      enum: Object.values(TipoCliente),
      required: [true, 'El tipo de cliente es obligatorio'],
    },
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    apellidos: {
      type: String,
      trim: true,
    },
    nombreComercial: {
      type: String,
      trim: true,
    },
    nif: {
      type: String,
      required: [true, 'El NIF/CIF es obligatorio'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email inválido'],
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
    },
    telefonoSecundario: {
      type: String,
      trim: true,
    },
    direccion: {
      calle: {
        type: String,
        required: [true, 'La calle es obligatoria'],
        trim: true,
      },
      ciudad: {
        type: String,
        required: [true, 'La ciudad es obligatoria'],
        trim: true,
      },
      provincia: {
        type: String,
        required: [true, 'La provincia es obligatoria'],
        trim: true,
      },
      codigoPostal: {
        type: String,
        required: [true, 'El código postal es obligatorio'],
        trim: true,
      },
      pais: {
        type: String,
        default: 'España',
        trim: true,
      },
    },
    activo: {
      type: Boolean,
      default: true,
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
clienteSchema.index({ nif: 1 });
clienteSchema.index({ email: 1 });
clienteSchema.index({ activo: 1 });

// Elasticsearch hooks
clienteSchema.post('save', async function () {
  try {
    const { searchService } = await import('../services/search.service');
    await searchService.indexCliente(this.toObject());
  } catch (error) {
    const logger = (await import('../utils/logger.util')).default;
    logger.error('Failed to index cliente in Elasticsearch', error);
  }
});

clienteSchema.post('remove', async function () {
  try {
    const { searchService } = await import('../services/search.service');
    const { CLIENTE_INDEX } = await import('../config/elasticsearch.config');
    await searchService.deleteFromIndex(this._id.toString(), CLIENTE_INDEX);
  } catch (error) {
    const logger = (await import('../utils/logger.util')).default;
    logger.error('Failed to delete cliente from Elasticsearch', error);
  }
});

export const Cliente = mongoose.model<ICliente>('Cliente', clienteSchema);
