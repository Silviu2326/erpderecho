# Shared Contracts

This directory contains shared contracts between backend and frontend to ensure consistency across the ERP Legal LexERP system.

## Structure

```
shared/
├── contracts/
│   ├── rbac.ts       # Unified Role-Based Access Control contract
│   └── index.ts      # Module exports
└── README.md         # This file
```

## RBAC Contract (`rbac.ts`)

The unified RBAC contract defines:

### Enums

| Enum | Description | Values |
|------|-------------|--------|
| `UserRole` | All user roles (10 total) | ADMIN, SOCIO, ABOGADO_SENIOR, ABOGADO_JUNIOR, PROCURADOR, PASANTE, SECRETARIA, CONTROLLER, CLIENTE, MARKETING_BD |
| `Permission` | All permissions (namespace format) | expediente:create, cliente:read, etc. |
| `RoleCategory` | Role grouping | administrative, legal, support, external, business_dev |
| `PermissionAction` | Standard actions | create, read, update, delete, export, etc. |
| `PermissionScope` | Permission scopes | all, own, assigned, team, dept |

### Interfaces

| Interface | Purpose |
|-----------|---------|
| `RoleMetadata` | Display metadata for UI (label, description, icon, color) |

### Constants

| Constant | Description |
|----------|-------------|
| `RoleDisplayMapping` | Maps UserRole to RoleMetadata for UI rendering |
| `RoleDefaultPermissions` | Maps each role to its default permission set |

### Transformation Functions

| Function | Direction | Example |
|----------|-----------|---------|
| `permissionToBackend()` | Frontend → Backend | `expediente:create` → `EXPEDIENTE_CREATE` |
| `permissionToFrontend()` | Backend → Frontend | `EXPEDIENTE_CREATE` → `expediente:create` |
| `roleToBackend()` | Frontend → Backend | `ADMIN` → `ADMIN` |
| `roleToFrontend()` | Backend → Frontend | `ADMIN` → `UserRole.ADMIN` |

### Utility Functions

| Function | Purpose |
|----------|---------|
| `isUserRole()` | Type guard for UserRole |
| `isPermission()` | Type guard for Permission |
| `getPermissionsForResource()` | Get all permissions for a resource |
| `getRoleMetadata()` | Get display metadata for a role |
| `getRolesByCategory()` | Get all roles in a category |

## Usage Examples

### Backend (Node.js/Express)

```typescript
import { 
  UserRole, 
  Permission, 
  RoleDefaultPermissions,
  permissionToBackend 
} from '../shared/contracts';

// Check role
if (user.rol === UserRole.ADMIN) {
  // Admin logic
}

// Get default permissions for a role
const permissions = RoleDefaultPermissions[UserRole.SOCIO];

// Convert to backend format for storage
const backendFormat = permissionToBackend(Permission.EXPEDIENTE_CREATE);
// Result: 'EXPEDIENTE_CREATE'
```

### Frontend (React)

```typescript
import { 
  UserRole, 
  Permission, 
  RoleDisplayMapping,
  permissionToFrontend 
} from '../../../server/src/shared/contracts';

// Display role name
const metadata = RoleDisplayMapping[UserRole.ABOGADO_SENIOR];
console.log(metadata.label); // 'Abogado Senior'

// Transform backend permission to frontend format
const frontendPerm = permissionToFrontend('EXPEDIENTE_CREATE');
// Result: Permission.EXPEDIENTE_CREATE ('expediente:create')
```

## Format Reference

### Role Format

| System | Format | Example |
|--------|--------|---------|
| Backend (DB) | UPPER_SNAKE_CASE | `ADMIN`, `ABOGADO_SENIOR` |
| Frontend (Enum) | UPPER_SNAKE_CASE | `UserRole.ADMIN` |
| Display | Title Case | `Administrador`, `Abogado Senior` |

### Permission Format

| System | Format | Example |
|--------|--------|---------|
| Backend (DB) | UPPER_SNAKE_CASE | `EXPEDIENTE_CREATE`, `EXPEDIENTE_READ_ALL` |
| Frontend (Enum) | namespace | `Permission.EXPEDIENTE_CREATE` = `'expediente:create'` |
| Display | Title Case | `Crear Expediente`, `Ver Todos los Expedientes` |

## Migration Notes

### From Old Backend Format

The contract is backward compatible with the existing backend:
- Roles: Same format (UPPER_SNAKE_CASE)
- Permissions: Uses namespace format in enum, transformer converts to UPPER_SNAKE for backend

### Adding New Roles

1. Add role to `UserRole` enum
2. Add metadata to `RoleDisplayMapping`
3. Add default permissions to `RoleDefaultPermissions`
4. Update this README

### Adding New Permissions

1. Add permission to `Permission` enum (namespace format)
2. Add to `RoleDefaultPermissions` for relevant roles
3. Update `PermissionAction` if it's a new action type

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-02-09 | Initial unified RBAC contract |
