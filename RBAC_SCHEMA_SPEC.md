# Unified RBAC Schema Specification
## ERP Legal LexERP - Backend/Frontend Standardization

**Version:** 1.0.0  
**Date:** 2026-02-09  
**Status:** DRAFT  
**Author:** BACKEND-DEV  

---

## 1. EXECUTIVE SUMMARY

This document defines the unified Role-Based Access Control (RBAC) schema to resolve inconsistencies between backend and frontend role/permission representations. It establishes standardized formats, enums, and bidirectional mapping requirements.

### Current Issues Identified
| Issue | Backend | Frontend | Impact |
|-------|---------|----------|--------|
| Role Values | `ADMIN`, `SOCIO`, `ABOGADO_SENIOR`... | `admin`, `socio`, `abogado_senior`... | Requires transformation |
| Permission Format | `EXPEDIENTE_CREATE` (UPPER_SNAKE) | `expediente:create` (namespace) | Requires transformation |
| Role Mismatch | 6 roles implemented | 10 roles defined | 4 roles missing in backend |
| Missing Roles | - | `PROCURADOR`, `CLIENTE`, `CONTROLLER`, `MARKETING_BD` | Not implemented |

---

## 2. ROLE ENUM CONSTANTS

### 2.1 Canonical Role Enum (Source of Truth)

```typescript
/**
 * UNIFIED ROLE ENUM
 * Use this enum across both backend and frontend
 * Backend storage: UPPER_SNAKE_CASE
 * Frontend display: Transformed via RoleDisplayMapping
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
```

### 2.2 Role Metadata (Frontend Display)

```typescript
/**
 * Role display metadata for UI rendering
 * Maps canonical role to human-readable format
 */
export interface RoleMetadata {
  label: string;           // Display name (e.g., "Abogado Senior")
  description: string;     // Role description
  category: RoleCategory;  // Grouping category
  icon?: string;          // Optional icon identifier
  color?: string;         // Optional color coding
}

export enum RoleCategory {
  ADMINISTRATIVE = 'administrative',
  LEGAL = 'legal',
  SUPPORT = 'support',
  EXTERNAL = 'external',
  BUSINESS_DEV = 'business_dev',
}

/**
 * FRONTEND DISPLAY MAPPING
 * Maps backend role format to frontend display format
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
```

---

## 3. PERMISSION FORMAT STANDARD

### 3.1 Canonical Permission Format

```typescript
/**
 * UNIFIED PERMISSION FORMAT: resource:action[:scope]
 * 
 * Format Rules:
 * - resource: Lowercase, singular noun (e.g., "expediente", "cliente")
 * - action: Lowercase verb (e.g., "create", "read", "update", "delete")
 * - scope: Optional qualifier (e.g., "all", "own", "assigned")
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
  // SYSTEM
  // ========================================
  SEARCH_ALL = 'search:all',
  AUDIT_VIEW = 'audit:view',
  SETTINGS_MANAGE = 'settings:manage',
}
```

### 3.2 Permission Actions Reference

```typescript
/**
 * Standard CRUD+ actions for resource permissions
 */
export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  // Extended actions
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
}

/**
 * Standard scope modifiers
 */
export enum PermissionScope {
  ALL = 'all',           // All records
  OWN = 'own',           // Own records only
  ASSIGNED = 'assigned', // Records assigned to user
  TEAM = 'team',         // Team records
  DEPARTMENT = 'dept',   // Department records
}
```

---

## 4. BIDIRECTIONAL MAPPING REQUIREMENTS

### 4.1 Mapping Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    BIDIRECTIONAL MAPPING FLOW                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   BACKEND                    TRANSFORMER                 FRONTEND│
│   ───────                    ───────────                 ────────│
│                                                                  │
│   UPPER_SNAKE_CASE  ←──────→  canonical format  ←──────→  UI    │
│   (Database)                 (TypeScript enum)           (Display)│
│                                                                  │
│   ADMIN              ←──────→  UserRole.ADMIN   ←──────→  "Admin"│
│   EXPEDIENTE_CREATE  ←──────→  Permission.EXP.. ←──────→  "Crear"│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 Backend-to-Frontend Mapping (Inbound)

```typescript
/**
 * Backend → Frontend Transformation
 * Converts database format to application format
 */

// Role transformation
export function roleToFrontend(backendRole: string): UserRole {
  // Backend stores: ADMIN, ABOGADO_SENIOR
  // Frontend enum: UserRole.ADMIN, UserRole.ABOGADO_SENIOR
  const normalized = backendRole.toUpperCase().trim();
  
  // Validate against enum
  if (Object.values(UserRole).includes(normalized as UserRole)) {
    return normalized as UserRole;
  }
  
  throw new Error(`Invalid role received from backend: ${backendRole}`);
}

// Permission transformation
export function permissionToFrontend(backendPermission: string): Permission {
  // Backend stores: EXPEDIENTE_CREATE, CLIENTE_READ_ALL
  // Frontend enum: Permission.EXPEDIENTE_CREATE, etc.
  
  const normalized = backendPermission
    .toLowerCase()
    .replace(/_([a-z]+)$/g, ':$1')      // expediente_create → expediente:create
    .replace(/_all$/, ':all')           // expediente_read_all → expediente:read:all
    .replace(/_own$/, ':own')           // expediente_read_own → expediente:read:own
    .replace(/_assigned$/, ':assigned');
  
  if (Object.values(Permission).includes(normalized as Permission)) {
    return normalized as Permission;
  }
  
  throw new Error(`Invalid permission received from backend: ${backendPermission}`);
}

// User transformation
export function userFromBackend(backendUser: any): User {
  return {
    id: backendUser.id || backendUser._id,
    email: backendUser.email,
    nombre: backendUser.nombre,
    apellidos: backendUser.apellidos,
    rol: roleToFrontend(backendUser.rol),
    permisos: (backendUser.permisos || []).map(permissionToFrontend),
    estado: backendUser.activo ? 'activo' : 'inactivo',
    departamento: backendUser.especialidad,
  };
}
```

### 4.3 Frontend-to-Backend Mapping (Outbound)

```typescript
/**
 * Frontend → Backend Transformation
 * Converts application format to database format
 */

// Role transformation
export function roleToBackend(role: UserRole): string {
  // Frontend enum: UserRole.ADMIN
  // Backend stores: ADMIN
  return role.toUpperCase();
}

// Permission transformation
export function permissionToBackend(permission: Permission): string {
  // Frontend enum: Permission.EXPEDIENTE_CREATE (expediente:create)
  // Backend stores: EXPEDIENTE_CREATE
  
  return permission
    .toUpperCase()
    .replace(/:/g, '_');  // expediente:create → EXPEDIENTE_CREATE
}

// User transformation
export function userToBackend(frontendUser: Partial<User>): any {
  return {
    ...frontendUser,
    rol: roleToBackend(frontendUser.rol!),
    permisos: (frontendUser.permisos || []).map(permissionToBackend),
    activo: frontendUser.estado === 'activo',
  };
}
```

### 4.4 API Response/Request Contracts

```typescript
/**
 * STANDARDIZED API CONTRACTS
 * All API communications must use these formats
 */

// ========================================
// API RESPONSE (Backend → Frontend)
// ========================================
interface ApiUserResponse {
  id: string;
  email: string;
  nombre: string;
  apellidos: string;
  rol: string;              // UPPER_SNAKE: "ADMIN", "ABOGADO_SENIOR"
  permisos: string[];       // UPPER_SNAKE: ["EXPEDIENTE_CREATE", "CLIENTE_READ"]
  activo: boolean;
  telefono?: string;
  especialidad?: string;
  colegiado?: string;
  createdAt: string;
  updatedAt: string;
}

// ========================================
// API REQUEST (Frontend → Backend)
// ========================================
interface ApiUserRequest {
  email: string;
  nombre: string;
  apellidos: string;
  rol: string;              // UPPER_SNAKE: "ADMIN"
  permisos?: string[];      // UPPER_SNAKE (optional, auto-generated from role)
  activo?: boolean;
  telefono?: string;
  especialidad?: string;
  colegiado?: string;
}

// ========================================
// INTERNAL APPLICATION FORMAT
// ========================================
interface User {
  id: string;
  email: string;
  nombre: string;
  apellidos: string;
  rol: UserRole;            // Enum: UserRole.ADMIN
  permisos: Permission[];   // Enum array: [Permission.EXPEDIENTE_CREATE]
  estado: 'activo' | 'inactivo';
  departamento?: string;
  telefono?: string;
  colegiado?: string;
}
```

---

## 5. ROLE-PERMISSION MATRIX

### 5.1 Default Permissions by Role

```typescript
/**
 * DEFAULT ROLE PERMISSIONS
 * Maps each role to its default set of permissions
 * These are assigned when creating/updating a user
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
```

---

## 6. IMPLEMENTATION CHECKLIST

### 6.1 Backend Tasks

- [ ] **Update UserRole enum** in `server/src/models/User.ts`
  - Add: `PROCURADOR`, `CLIENTE`, `CONTROLLER`, `MARKETING_BD`
  - Remove: None (keep existing for backward compatibility)

- [ ] **Update Permission enum** in `server/src/models/User.ts`
  - Add scoped permissions: `*_ALL`, `*_OWN`, `*_ASSIGNED`
  - Ensure all permissions from this spec are included

- [ ] **Update auth.service.ts**
  - Implement `generateRolePermissions()` with new RoleDefaultPermissions
  - Handle all 10 roles

- [ ] **Update database seeders**
  - Add default users for new roles

### 6.2 Frontend Tasks

- [ ] **Update UserRole enum** in `react-tailwind-app/types/auth.ts`
  - Sync with backend canonical enum
  - Use UPPER_SNAKE_CASE values

- [ ] **Update Permission enum** in `react-tailwind-app/types/auth.ts`
  - Use namespace format (resource:action)

- [ ] **Update rbac-transformer.ts**
  - Implement bidirectional mapping functions per this spec
  - Add validation for all roles/permissions

- [ ] **Update RoleDisplayMapping**
  - Add metadata for new roles

### 6.3 Testing Tasks

- [ ] **Unit tests** for all transformation functions
- [ ] **Integration tests** for role-permission assignment
- [ ] **E2E tests** for each role's access control

---

## 7. MIGRATION STRATEGY

### Phase 1: Add New Roles (Backward Compatible)
1. Add new roles to backend enum
2. Add new permissions to backend enum
3. Update role-permission mapping

### Phase 2: Frontend Sync
1. Update frontend enums
2. Implement transformation layer
3. Update components

### Phase 3: Data Migration
1. Update existing user roles if needed
2. Backfill permissions for existing users

### Phase 4: Deprecation
1. Mark old formats as deprecated
2. Update documentation
3. Remove legacy code in next major version

---

## 8. APPENDIX

### A. Complete Permission List

| Permission | Backend Format | Description |
|------------|----------------|-------------|
| `expediente:create` | `EXPEDIENTE_CREATE` | Create new case |
| `expediente:read` | `EXPEDIENTE_READ` | Read case (context-dependent scope) |
| `expediente:read:all` | `EXPEDIENTE_READ_ALL` | Read all cases |
| `expediente:read:own` | `EXPEDIENTE_READ_OWN` | Read own cases only |
| `expediente:read:assigned` | `EXPEDIENTE_READ_ASSIGNED` | Read assigned cases |
| `expediente:update` | `EXPEDIENTE_UPDATE` | Update case |
| `expediente:delete` | `EXPEDIENTE_DELETE` | Delete case |
| ... | ... | ... |

### B. Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-02-09 | Initial specification |

---

**END OF SPECIFICATION**
