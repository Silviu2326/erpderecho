import jwt from 'jsonwebtoken';
import { User, IUser, UserRole, Permission } from '../models/User';
import env from '../config/env';
import logger from '../utils/logger.util';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  nombre: string;
  apellidos: string;
  email: string;
  password: string;
  rol: UserRole;
  telefono?: string;
  especialidad?: string;
  colegiado?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    nombre: string;
    apellidos: string;
    email: string;
    rol: UserRole;
    permisos: Permission[];
  };
  token: string;
}

class AuthService {
  /**
   * Generate JWT token
   */
  generateToken(userId: string): string {
    return jwt.sign({ userId }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRE,
    });
  }

  /**
   * Generate role-based permissions
   */
  generateRolePermissions(rol: UserRole): Permission[] {
    const permissions: Permission[] = [];

    switch (rol) {
      case UserRole.ADMIN:
        // Admin has all permissions
        return Object.values(Permission);

      case UserRole.SOCIO:
        // Socio has almost all permissions
        permissions.push(
          // Users
          Permission.USER_READ,
          Permission.USER_UPDATE,
          // Expedientes
          Permission.EXPEDIENTE_CREATE,
          Permission.EXPEDIENTE_READ,
          Permission.EXPEDIENTE_UPDATE,
          Permission.EXPEDIENTE_DELETE,
          // Clientes
          Permission.CLIENTE_CREATE,
          Permission.CLIENTE_READ,
          Permission.CLIENTE_UPDATE,
          Permission.CLIENTE_DELETE,
          // Facturas
          Permission.FACTURA_CREATE,
          Permission.FACTURA_READ,
          Permission.FACTURA_UPDATE,
          Permission.FACTURA_DELETE,
          // Documentos
          Permission.DOCUMENTO_CREATE,
          Permission.DOCUMENTO_READ,
          Permission.DOCUMENTO_UPDATE,
          Permission.DOCUMENTO_DELETE,
          Permission.DOCUMENTO_ENCRYPT,
          Permission.DOCUMENTO_DECRYPT,
          // Signatures
          Permission.SIGNATURE_REQUEST,
          Permission.SIGNATURE_VOID,
          // Search
          Permission.SEARCH_ALL,
          // Dashboard
          Permission.DASHBOARD_VIEW,
          Permission.DASHBOARD_ADMIN
        );
        break;

      case UserRole.ABOGADO_SENIOR:
        permissions.push(
          // Expedientes
          Permission.EXPEDIENTE_CREATE,
          Permission.EXPEDIENTE_READ,
          Permission.EXPEDIENTE_UPDATE,
          // Clientes
          Permission.CLIENTE_CREATE,
          Permission.CLIENTE_READ,
          Permission.CLIENTE_UPDATE,
          // Facturas
          Permission.FACTURA_CREATE,
          Permission.FACTURA_READ,
          Permission.FACTURA_UPDATE,
          // Documentos
          Permission.DOCUMENTO_CREATE,
          Permission.DOCUMENTO_READ,
          Permission.DOCUMENTO_UPDATE,
          Permission.DOCUMENTO_DELETE,
          Permission.DOCUMENTO_ENCRYPT,
          Permission.DOCUMENTO_DECRYPT,
          // Signatures
          Permission.SIGNATURE_REQUEST,
          // Search
          Permission.SEARCH_ALL,
          // Dashboard
          Permission.DASHBOARD_VIEW
        );
        break;

      case UserRole.ABOGADO_JUNIOR:
        permissions.push(
          // Expedientes
          Permission.EXPEDIENTE_CREATE,
          Permission.EXPEDIENTE_READ,
          Permission.EXPEDIENTE_UPDATE,
          // Clientes
          Permission.CLIENTE_READ,
          // Facturas
          Permission.FACTURA_READ,
          // Documentos
          Permission.DOCUMENTO_CREATE,
          Permission.DOCUMENTO_READ,
          Permission.DOCUMENTO_UPDATE,
          // Signatures
          Permission.SIGNATURE_REQUEST,
          // Dashboard
          Permission.DASHBOARD_VIEW
        );
        break;

      case UserRole.PASANTE:
        permissions.push(
          // Expedientes
          Permission.EXPEDIENTE_READ,
          // Clientes
          Permission.CLIENTE_READ,
          // Documentos
          Permission.DOCUMENTO_READ,
          // Dashboard
          Permission.DASHBOARD_VIEW
        );
        break;

      case UserRole.SECRETARIA:
        permissions.push(
          // Expedientes
          Permission.EXPEDIENTE_READ,
          // Clientes
          Permission.CLIENTE_CREATE,
          Permission.CLIENTE_READ,
          Permission.CLIENTE_UPDATE,
          // Facturas
          Permission.FACTURA_CREATE,
          Permission.FACTURA_READ,
          // Documentos
          Permission.DOCUMENTO_CREATE,
          Permission.DOCUMENTO_READ,
          // Dashboard
          Permission.DASHBOARD_VIEW
        );
        break;
    }

    return permissions;
  }

  /**
   * Register new user
   */
  async register(dto: RegisterDto): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: dto.email });
      if (existingUser) {
        throw new Error('El email ya está registrado');
      }

      // Generate permissions based on role
      const permisos = this.generateRolePermissions(dto.rol);

      // Create user
      const user = await User.create({
        ...dto,
        permisos,
      });

      const token = this.generateToken(user._id.toString());

      logger.info(`User registered: ${user.email}`);

      return {
        user: {
          id: user._id.toString(),
          nombre: user.nombre,
          apellidos: user.apellidos,
          email: user.email,
          rol: user.rol,
          permisos: user.permisos,
        },
        token,
      };
    } catch (error: any) {
      logger.error('Registration failed:', error);
      throw new Error(`Error al registrar usuario: ${error.message}`);
    }
  }

  /**
   * Login user
   */
  async login(dto: LoginDto): Promise<AuthResponse> {
    try {
      // Find user with password field
      const user = await User.findOne({ email: dto.email }).select('+password');

      if (!user) {
        throw new Error('Credenciales inválidas');
      }

      if (!user.activo) {
        throw new Error('Usuario inactivo');
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(dto.password);

      if (!isPasswordValid) {
        throw new Error('Credenciales inválidas');
      }

      const token = this.generateToken(user._id.toString());

      logger.info(`User logged in: ${user.email}`);

      return {
        user: {
          id: user._id.toString(),
          nombre: user.nombre,
          apellidos: user.apellidos,
          email: user.email,
          rol: user.rol,
          permisos: user.permisos,
        },
        token,
      };
    } catch (error: any) {
      logger.error('Login failed:', error);
      throw new Error(error.message || 'Error al iniciar sesión');
    }
  }

  /**
   * Get user profile
   */
  async getProfile(userId: string): Promise<IUser | null> {
    try {
      return await User.findById(userId);
    } catch (error) {
      logger.error('Failed to get profile:', error);
      return null;
    }
  }
}

export const authService = new AuthService();
