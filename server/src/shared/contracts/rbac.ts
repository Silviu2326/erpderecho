/**
 * UNIFIED RBAC CONTRACT
 * ERP Legal LexERP - Shared Backend/Frontend Contract
 * 
 * This file serves as the single source of truth for:
 * - UserRole enum (canonical format)
 * - Permission enum (namespace format)
 * - Role metadata for display
 * - Permission transformation utilities
 * 
 * @version 1.0.0
 * @author BACKEND-DEV
 */

// ========================================
// ROLE DEFINITIONS
// ========================================

/**
 * Canonical User Role Enum
 * Backend storage: UPPER_SNAKE_CASE
 * Frontend usage: Same enum value
 */
export enum UserRole {
  // Administrative Roles
  ADMIN = 'ADMIN',
  
  // Legal Professional Roles
  SOCIO = 'SOCIO',
  ABOGADO_SENIOR = 'ABOGADO_SENIOR',
  ABOGADO_JUNIOR = 'ABOGADO_JUNIOR',
  PROCURADOR = 'PROCURADOR',
  PASANTE = 'PASANTE',
  
  // Support Roles
  SECRETARIA = 'SECRETARIA',
  CONTROLLER = 'CONTROLLER',
  
  // External Roles
  CLIENTE = 'CLIENTE',
  
  // Business Development
  MARKETING_BD = 'MARKETING_BD',
}

/**
 * Role Categories for UI Organization
 */
export enum RoleCategory {
  ADMINISTRATIVE = 'administrative',
  LEGAL = 'legal',
  SUPPORT = 'support',
  EXTERNAL = 'external',
  BUSINESS_DEV = 'business_dev',
}

/**
 * Role Display Metadata
 * Maps canonical role to human-readable UI format
 */
export interface RoleMetadata {
  label: string;
  description: string;
  category: RoleCategory;
  icon?: string;
  color?: string;
}

/**
 * Frontend Display Mapping
 * Complete metadata for all roles
 */
export const RoleDisplayMapping: Record<UserRole, RoleMetadata> = {
  [UserRole.ADMIN]: {
    label: 'Administrador',
    description: 'Acceso total al sistema',
    category: RoleCategory.ADMINISTRATIVE,
    icon: 'shield',
    color: '#ef4444',
  },
  [UserRole.SOCIO]: {
    label: 'Socio',
    description: 'Director de área con acceso completo',
    category: RoleCategory.LEGAL,
    icon: 'crown',
    color: '#f59e0b',
  },
  [UserRole.ABOGADO_SENIOR]: {
    label: 'Abogado Senior',
    description: 'Abogado senior/of counsel',
    category: RoleCategory.LEGAL,
    icon: 'scale',
    color: '#3b82f6',
  },
  [UserRole.ABOGADO_JUNIOR]: {
    label: 'Abogado Junior',
    description: 'Abogado junior/asociado',
    category: RoleCategory.LEGAL,
    icon: 'scale',
    color: '#60a5fa',
  },
  [UserRole.PROCURADOR]: {
    label: 'Procurador',
    description: 'Acceso procesal limitado',
    category: RoleCategory.LEGAL,
    icon: 'file-text',
    color: '#8b5cf6',
  },
  [UserRole.PASANTE]: {
    label: 'Pasante',
    description: 'Practicante/pasante',
    category: RoleCategory.LEGAL,
    icon: 'graduation-cap',
    color: '#10b981',
  },
  [UserRole.SECRETARIA]: {
    label: 'Secretaría',
    description: 'Secretaria/administrativo',
    category: RoleCategory.SUPPORT,
    icon: 'clipboard',
    color: '#6b7280',
  },
  [UserRole.CONTROLLER]: {
    label: 'Controller',
    description: 'Gestor financiero',
    category: RoleCategory.SUPPORT,
    icon: 'calculator',
    color: '#059669',
  },
  [UserRole.CLIENTE]: {
    label: 'Cliente',
    description: 'Cliente externo (portal limitado)',
    category: RoleCategory.EXTERNAL,
    icon: 'user',
    color: '#6366f1',
  },
  [UserRole.MARKETING_BD]: {
    label: 'Marketing & BD',
    description: 'Marketing y Business Development',
    category: RoleCategory.BUSINESS_DEV,
    icon: 'trending-up',
    color: '#ec4899',
  },
};

// ========================================
// PERMISSION DEFINITIONS
// ========================================

/**
 * UNIFIED PERMISSION FORMAT: resource:action[:scope]
 * 
 * Format Rules:
 * - resource: Lowercase, singular noun (expediente, cliente, documento)
 * - action: Lowercase verb (create, read, update, delete)
 * - scope: Optional qualifier (all, own, assigned)
 * 
 * Backend Storage: UPPER_SNAKE_CASE (EXPEDIENTE_CREATE)
 * Frontend Usage: namespace format (expediente:create)
 */
export enum Permission {
  // ========================================
  // EXPEDIENTES (Cases)
  // ========================================
  EXPEDIENTE_CREATE = 'expediente:create',
  EXPEDIENTE_READ = 'expediente:read',
  EXPEDIENTE_UPDATE = 'expediente:update',
  EXPEDIENTE_DELETE = 'expediente:delete',
  EXPEDIENTE_READ_ALL = 'expediente:read:all',
  EXPEDIENTE_READ_OWN = 'expediente:read:own',
  EXPEDIENTE_READ_ASSIGNED = 'expediente:read:assigned',
  EXPEDIENTE_EXPORT = 'expediente:export',
  EXPEDIENTE_IMPORT = 'expediente:import',
  
  // ========================================
  // CLIENTES (Clients)
  // ========================================
  CLIENTE_CREATE = 'cliente:create',
  CLIENTE_READ = 'cliente:read',
  CLIENTE_UPDATE = 'cliente:update',
  CLIENTE_DELETE = 'cliente:delete',
  CLIENTE_READ_ALL = 'cliente:read:all',
  CLIENTE_READ_OWN = 'cliente:read:own',
  CLIENTE_EXPORT = 'cliente:export',
  
  // ========================================
  // FACTURAS (Invoices)
  // ========================================
  FACTURA_CREATE = 'factura:create',
  FACTURA_READ = 'factura:read',
  FACTURA_UPDATE = 'factura:update',
  FACTURA_DELETE = 'factura:delete',
  FACTURA_SEND = 'factura:send',
  FACTURA_READ_ALL = 'factura:read:all',
  FACTURA_READ_OWN = 'factura:read:own',
  FACTURA_APPROVE = 'factura:approve',
  
  // ========================================
  // TIME TRACKING
  // ========================================
  TIME_ENTRY_CREATE = 'time_entry:create',
  TIME_ENTRY_READ = 'time_entry:read',
  TIME_ENTRY_UPDATE = 'time_entry:update',
  TIME_ENTRY_DELETE = 'time_entry:delete',
  TIME_ENTRY_READ_ALL = 'time_entry:read:all',
  TIME_ENTRY_APPROVE = 'time_entry:approve',
  
  // ========================================
  // DOCUMENTOS (Documents)
  // ========================================
  DOCUMENTO_CREATE = 'documento:create',
  DOCUMENTO_READ = 'documento:read',
  DOCUMENTO_UPDATE = 'documento:update',
  DOCUMENTO_DELETE = 'documento:delete',
  DOCUMENTO_ENCRYPT = 'documento:encrypt',
  DOCUMENTO_DECRYPT = 'documento:decrypt',
  DOCUMENTO_SIGN = 'documento:sign',
  DOCUMENTO_SHARE = 'documento:share',
  
  // ========================================
  // USUARIOS (Users)
  // ========================================
  USER_CREATE = 'user:create',
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',
  USER_READ_ALL = 'user:read:all',
  USER_MANAGE_ROLES = 'user:manage:roles',
  USER_MANAGE_PERMISSIONS = 'user:manage:permissions',
  
  // ========================================
  // CRM / OPPORTUNITIES
  // ========================================
  CRM_VIEW = 'crm:view',
  OPPORTUNITY_CREATE = 'opportunity:create',
  OPPORTUNITY_READ = 'opportunity:read',
  OPPORTUNITY_UPDATE = 'opportunity:update',
  OPPORTUNITY_DELETE = 'opportunity:delete',
  OPPORTUNITY_READ_ALL = 'opportunity:read:all',
  CONFLICT_CHECK = 'conflict:check',
  
  // ========================================
  // DASHBOARD & ANALYTICS
  // ========================================
  DASHBOARD_VIEW = 'dashboard:view',
  DASHBOARD_ADMIN = 'dashboard:admin',
  ANALYTICS_VIEW = 'analytics:view',
  ANALYTICS_FINANCIAL = 'analytics:financial',
  ANALYTICS_LEGAL = 'analytics:legal',
  
  // ========================================
  // FIRMAS (Signatures)
  // ========================================
  SIGNATURE_REQUEST = 'signature:request',
  SIGNATURE_VOID = 'signature:void',
  
  // ========================================
  // SYSTEM
  // ========================================
  SEARCH_ALL = 'search:all',
  AUDIT_VIEW = 'audit:view',
  SETTINGS_MANAGE = 'settings:manage',
}

/**
 * Standard Permission Actions
 * Used for dynamic permission generation
 */
export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  EXPORT = 'export',
  IMPORT = 'import',
  SHARE = 'share',
  APPROVE = 'approve',
  REJECT = 'reject',
  ASSIGN = 'assign',
  ENCRYPT = 'encrypt',
  DECRYPT = 'decrypt',
  SIGN = 'sign',
  SEND = 'send',
  MANAGE = 'manage',
  VIEW = 'view',
  CHECK = 'check',
  REQUEST = 'request',
  VOID = 'void',
}

/**
 * Permission Scope Modifiers
 */
export enum PermissionScope {
  ALL = 'all',
  OWN = 'own',
  ASSIGNED = 'assigned',
  TEAM = 'team',
  DEPARTMENT = 'dept',
}

// ========================================
// BIDIRECTIONAL TRANSFORMATION UTILITIES
// ========================================

/**
 * Transform permission from namespace format to backend UPPER_SNAKE_CASE
 * Example: 'expediente:create' → 'EXPEDIENTE_CREATE'
 * Example: 'expediente:read:all' → 'EXPEDIENTE_READ_ALL'
 */
export function permissionToBackend(permission: Permission): string {
  return permission
    .toUpperCase()
    .replace(/:/g, '_');
}

/**
 * Transform permission from backend UPPER_SNAKE_CASE to namespace format
 * Example: 'EXPEDIENTE_CREATE' → 'expediente:create'
 * Example: 'EXPEDIENTE_READ_ALL' → 'expediente:read:all'
 */
export function permissionToFrontend(backendPermission: string): Permission {
  // Convert UPPER_SNAKE_CASE to namespace format
  const normalized = backendPermission
    .toLowerCase()
    .replace(/_([a-z]+)$/g, ':$1')        // expediente_read → expediente:read
    .replace(/:all$/, ':all')             // Already correct
    .replace(/:own$/, ':own')             // Already correct
    .replace(/:assigned$/, ':assigned');  // Already correct
  
  // Handle compound patterns (e.g., expediente_read_all → expediente:read:all)
  const withScope = normalized
    .replace(/:read:all$/, ':read:all')
    .replace(/:read:own$/, ':read:own')
    .replace(/:read:assigned$/, ':read:assigned');
  
  if (Object.values(Permission).includes(withScope as Permission)) {
    return withScope as Permission;
  }
  
  throw new Error(`Invalid permission received from backend: ${backendPermission}`);
}

/**
 * Transform role to backend format (already UPPER_SNAKE, validates)
 */
export function roleToBackend(role: UserRole): string {
  return role.toUpperCase();
}

/**
 * Transform role from backend format (validates and returns enum)
 */
export function roleToFrontend(backendRole: string): UserRole {
  const normalized = backendRole.toUpperCase().trim();
  
  if (Object.values(UserRole).includes(normalized as UserRole)) {
    return normalized as UserRole;
  }
  
  throw new Error(`Invalid role received from backend: ${backendRole}`);
}

// ========================================
// ROLE-PERMISSION MATRIX (Default Permissions)
// ========================================

/**
 * Default permissions assigned to each role
 * Used during user creation/role change
 */
export const RoleDefaultPermissions: Record<UserRole, Permission[]> = {
  [UserRole.ADMIN]: [
    // Admin has ALL permissions
    ...Object.values(Permission),
  ],
  
  [UserRole.SOCIO]: [
    // Users
    Permission.USER_READ,
    Permission.USER_READ_ALL,
    Permission.USER_UPDATE,
    // Expedientes
    Permission.EXPEDIENTE_CREATE,
    Permission.EXPEDIENTE_READ,
    Permission.EXPEDIENTE_READ_ALL,
    Permission.EXPEDIENTE_UPDATE,
    Permission.EXPEDIENTE_DELETE,
    Permission.EXPEDIENTE_EXPORT,
    // Clientes
    Permission.CLIENTE_CREATE,
    Permission.CLIENTE_READ,
    Permission.CLIENTE_READ_ALL,
    Permission.CLIENTE_UPDATE,
    Permission.CLIENTE_DELETE,
    // Facturas
    Permission.FACTURA_CREATE,
    Permission.FACTURA_READ,
    Permission.FACTURA_READ_ALL,
    Permission.FACTURA_UPDATE,
    Permission.FACTURA_DELETE,
    Permission.FACTURA_APPROVE,
    // Time tracking
    Permission.TIME_ENTRY_CREATE,
    Permission.TIME_ENTRY_READ,
    Permission.TIME_ENTRY_READ_ALL,
    Permission.TIME_ENTRY_APPROVE,
    // Documentos
    Permission.DOCUMENTO_CREATE,
    Permission.DOCUMENTO_READ,
    Permission.DOCUMENTO_UPDATE,
    Permission.DOCUMENTO_DELETE,
    Permission.DOCUMENTO_ENCRYPT,
    Permission.DOCUMENTO_DECRYPT,
    Permission.DOCUMENTO_SIGN,
    // CRM
    Permission.CRM_VIEW,
    Permission.OPPORTUNITY_CREATE,
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_READ_ALL,
    Permission.OPPORTUNITY_UPDATE,
    Permission.CONFLICT_CHECK,
    // Dashboard
    Permission.DASHBOARD_VIEW,
    Permission.DASHBOARD_ADMIN,
    Permission.ANALYTICS_VIEW,
    Permission.ANALYTICS_FINANCIAL,
    Permission.ANALYTICS_LEGAL,
    // Signatures
    Permission.SIGNATURE_REQUEST,
    Permission.SIGNATURE_VOID,
    // System
    Permission.SEARCH_ALL,
    Permission.AUDIT_VIEW,
  ],
  
  [UserRole.ABOGADO_SENIOR]: [
    // Expedientes
    Permission.EXPEDIENTE_CREATE,
    Permission.EXPEDIENTE_READ,
    Permission.EXPEDIENTE_READ_OWN,
    Permission.EXPEDIENTE_READ_ASSIGNED,
    Permission.EXPEDIENTE_UPDATE,
    // Clientes
    Permission.CLIENTE_CREATE,
    Permission.CLIENTE_READ,
    Permission.CLIENTE_READ_OWN,
    Permission.CLIENTE_UPDATE,
    // Facturas
    Permission.FACTURA_READ,
    Permission.FACTURA_READ_OWN,
    // Time tracking
    Permission.TIME_ENTRY_CREATE,
    Permission.TIME_ENTRY_READ,
    Permission.TIME_ENTRY_UPDATE,
    Permission.TIME_ENTRY_DELETE,
    // Documentos
    Permission.DOCUMENTO_CREATE,
    Permission.DOCUMENTO_READ,
    Permission.DOCUMENTO_UPDATE,
    Permission.DOCUMENTO_DELETE,
    Permission.DOCUMENTO_ENCRYPT,
    Permission.DOCUMENTO_DECRYPT,
    Permission.DOCUMENTO_SIGN,
    Permission.DOCUMENTO_SHARE,
    // CRM
    Permission.CRM_VIEW,
    Permission.OPPORTUNITY_CREATE,
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_UPDATE,
    Permission.CONFLICT_CHECK,
    // Dashboard
    Permission.DASHBOARD_VIEW,
    Permission.ANALYTICS_VIEW,
    // Signatures
    Permission.SIGNATURE_REQUEST,
    // System
    Permission.SEARCH_ALL,
  ],
  
  [UserRole.ABOGADO_JUNIOR]: [
    // Expedientes (own only)
    Permission.EXPEDIENTE_READ,
    Permission.EXPEDIENTE_READ_OWN,
    Permission.EXPEDIENTE_UPDATE,
    // Clientes (read only)
    Permission.CLIENTE_READ,
    Permission.CLIENTE_READ_OWN,
    // Facturas (read only)
    Permission.FACTURA_READ,
    Permission.FACTURA_READ_OWN,
    // Time tracking (own)
    Permission.TIME_ENTRY_CREATE,
    Permission.TIME_ENTRY_READ,
    Permission.TIME_ENTRY_UPDATE,
    Permission.TIME_ENTRY_DELETE,
    // Documentos
    Permission.DOCUMENTO_CREATE,
    Permission.DOCUMENTO_READ,
    Permission.DOCUMENTO_UPDATE,
    // Dashboard
    Permission.DASHBOARD_VIEW,
    // Signatures
    Permission.SIGNATURE_REQUEST,
  ],
  
  [UserRole.PROCURADOR]: [
    // Expedientes (assigned as procurador only)
    Permission.EXPEDIENTE_READ,
    Permission.EXPEDIENTE_READ_ASSIGNED,
    // Documentos (procesales only)
    Permission.DOCUMENTO_CREATE,
    Permission.DOCUMENTO_READ,
    Permission.DOCUMENTO_SIGN,
    // Dashboard (minimal)
    Permission.DASHBOARD_VIEW,
  ],
  
  [UserRole.PASANTE]: [
    // Expedientes (read only, assigned)
    Permission.EXPEDIENTE_READ,
    Permission.EXPEDIENTE_READ_ASSIGNED,
    // Clientes (read only)
    Permission.CLIENTE_READ,
    // Time tracking (own)
    Permission.TIME_ENTRY_CREATE,
    Permission.TIME_ENTRY_READ,
    // Documentos (read only)
    Permission.DOCUMENTO_READ,
    // Dashboard (minimal)
    Permission.DASHBOARD_VIEW,
  ],
  
  [UserRole.SECRETARIA]: [
    // Expedientes (read only)
    Permission.EXPEDIENTE_READ,
    Permission.EXPEDIENTE_READ_ALL,
    // Clientes
    Permission.CLIENTE_CREATE,
    Permission.CLIENTE_READ,
    Permission.CLIENTE_READ_ALL,
    Permission.CLIENTE_UPDATE,
    // Facturas
    Permission.FACTURA_CREATE,
    Permission.FACTURA_READ,
    Permission.FACTURA_READ_ALL,
    Permission.FACTURA_SEND,
    // Documentos
    Permission.DOCUMENTO_CREATE,
    Permission.DOCUMENTO_READ,
    Permission.DOCUMENTO_SHARE,
    // Dashboard
    Permission.DASHBOARD_VIEW,
  ],
  
  [UserRole.CONTROLLER]: [
    // Facturas (full access)
    Permission.FACTURA_READ,
    Permission.FACTURA_READ_ALL,
    Permission.FACTURA_UPDATE,
    Permission.FACTURA_APPROVE,
    // Time tracking (all)
    Permission.TIME_ENTRY_READ,
    Permission.TIME_ENTRY_READ_ALL,
    Permission.TIME_ENTRY_APPROVE,
    // Analytics (financial)
    Permission.ANALYTICS_VIEW,
    Permission.ANALYTICS_FINANCIAL,
    // Dashboard
    Permission.DASHBOARD_VIEW,
  ],
  
  [UserRole.CLIENTE]: [
    // Expedientes (own only - explicit filter)
    Permission.EXPEDIENTE_READ,
    Permission.EXPEDIENTE_READ_OWN,
    // Documentos (shared only)
    Permission.DOCUMENTO_READ,
    // Dashboard (client portal)
    Permission.DASHBOARD_VIEW,
  ],
  
  [UserRole.MARKETING_BD]: [
    // CRM (full access)
    Permission.CRM_VIEW,
    Permission.OPPORTUNITY_CREATE,
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_READ_ALL,
    Permission.OPPORTUNITY_UPDATE,
    Permission.OPPORTUNITY_DELETE,
    Permission.CONFLICT_CHECK,
    // Clientes (metadata only)
    Permission.CLIENTE_READ,
    // Analytics (BD)
    Permission.ANALYTICS_VIEW,
    // Dashboard
    Permission.DASHBOARD_VIEW,
  ],
};

// ========================================
// TYPE GUARDS
// ========================================

/**
 * Type guard to check if a string is a valid UserRole
 */
export function isUserRole(value: string): value is UserRole {
  return Object.values(UserRole).includes(value as UserRole);
}

/**
 * Type guard to check if a string is a valid Permission
 */
export function isPermission(value: string): value is Permission {
  return Object.values(Permission).includes(value as Permission);
}

/**
 * Get all permissions for a specific resource
 */
export function getPermissionsForResource(resource: string): Permission[] {
  const prefix = `${resource.toLowerCase()}:`;
  return Object.values(Permission).filter(p => p.startsWith(prefix));
}

/**
 * Get display metadata for a role
 */
export function getRoleMetadata(role: UserRole): RoleMetadata {
  return RoleDisplayMapping[role];
}

/**
 * Get all roles in a category
 */
export function getRolesByCategory(category: RoleCategory): UserRole[] {
  return Object.entries(RoleDisplayMapping)
    .filter(([_, metadata]) => metadata.category === category)
    .map(([role, _]) => role as UserRole);
}

// ========================================
// EXPORTS SUMMARY
// ========================================

export default {
  UserRole,
  RoleCategory,
  RoleDisplayMapping,
  Permission,
  PermissionAction,
  PermissionScope,
  RoleDefaultPermissions,
  permissionToBackend,
  permissionToFrontend,
  roleToBackend,
  roleToFrontend,
  isUserRole,
  isPermission,
  getPermissionsForResource,
  getRoleMetadata,
  getRolesByCategory,
};
