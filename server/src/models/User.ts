import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// Import unified enums from shared contract
import {
  UserRole,
  Permission,
} from '../shared/contracts/rbac';

// Re-export enums for backward compatibility
export { UserRole, Permission };

export interface IUser extends Document {
  nombre: string;
  apellidos: string;
  email: string;
  password: string;
  rol: UserRole;
  permisos: Permission[];
  activo: boolean;
  telefono?: string;
  especialidad?: string;
  colegiado?: string;
  createdAt: Date;
  updatedAt: Date;

  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  hasPermission(permission: Permission): boolean;
}

const userSchema = new Schema<IUser>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    apellidos: {
      type: String,
      required: [true, 'Los apellidos son obligatorios'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email inválido'],
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false,
    },
    rol: {
      type: String,
      enum: Object.values(UserRole),
      required: [true, 'El rol es obligatorio'],
    },
    permisos: {
      type: [String],
      enum: Object.values(Permission),
      default: [],
    },
    activo: {
      type: Boolean,
      default: true,
    },
    telefono: {
      type: String,
      trim: true,
    },
    especialidad: {
      type: String,
      trim: true,
    },
    colegiado: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster email lookups
userSchema.index({ email: 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to check if user has specific permission
userSchema.methods.hasPermission = function (permission: Permission): boolean {
  return this.permisos.includes(permission);
};

// Virtual for full name
userSchema.virtual('nombreCompleto').get(function () {
  return `${this.nombre} ${this.apellidos}`;
});

export const User = mongoose.model<IUser>('User', userSchema);
