import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { Permission } from '../shared/contracts/rbac';
import env from '../config/env';

export interface AuthRequest extends Request {
  user?: IUser;
}

/**
 * Verify JWT token and attach user to request
 */
export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'No se proporcionó token de autenticación',
      });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string };

    const user = await User.findById(decoded.userId);

    if (!user || !user.activo) {
      res.status(401).json({
        success: false,
        message: 'Usuario no válido o inactivo',
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token inválido o expirado',
    });
  }
}

/**
 * Check if user has required permission
 */
export function requirePermission(...permissions: Permission[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'No autenticado',
      });
      return;
    }

    const hasPermission = permissions.some((permission) =>
      req.user!.hasPermission(permission)
    );

    if (!hasPermission) {
      res.status(403).json({
        success: false,
        message: 'No tiene permisos suficientes para esta acción',
        required: permissions,
      });
      return;
    }

    next();
  };
}

/**
 * Check if user has specific role
 */
export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'No autenticado',
      });
      return;
    }

    if (!roles.includes(req.user.rol)) {
      res.status(403).json({
        success: false,
        message: 'No tiene el rol requerido para esta acción',
        required: roles,
      });
      return;
    }

    next();
  };
}
