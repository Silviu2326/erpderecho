# Unified RBAC Contract - Implementation Summary

**Status:** ✅ COMPLETE  
**Author:** BACKEND-DEV  
**Date:** 2026-02-09  
**Iteration:** 1/3

---

## Deliverables

### 1. Core Contract File
**File:** `server/src/shared/contracts/rbac.ts` (664 lines)

Contains the complete unified RBAC definition:

#### Enums (5 total)

| Enum | Values Count | Description |
|------|--------------|-------------|
| `UserRole` | 10 | All system roles |
| `Permission` | 45+ | All permissions (namespace format) |
| `RoleCategory` | 5 | Role grouping categories |
| `PermissionAction` | 18 | Standard CRUD+ actions |
| `PermissionScope` | 5 | Permission scope modifiers |

#### Interfaces (1 total)

| Interface | Purpose |
|-----------|---------|
| `RoleMetadata` | UI display metadata (label, description, icon, color) |

#### Constants (2 total)

| Constant | Description |
|----------|-------------|
| `RoleDisplayMapping` | Maps roles to display metadata |
| `RoleDefaultPermissions` | Maps each role to its default permissions |

#### Functions (11 total)

| Category | Functions |
|----------|-----------|
| **Transformers** | `permissionToBackend()`, `permissionToFrontend()`, `roleToBackend()`, `roleToFrontend()` |
| **Type Guards** | `isUserRole()`, `isPermission()` |
| **Utilities** | `getPermissionsForResource()`, `getRoleMetadata()`, `getRolesByCategory()` |

---

### 2. Module Index
**File:** `server/src/shared/contracts/index.ts`

Exports all contracts with convenient namespace re-exports.

---

### 3. Documentation

| File | Purpose | Size |
|------|---------|------|
| `README.md` | Usage guide and examples | 4.6 KB |
| `IMPLEMENTATION_GUIDE.md` | Step-by-step backend integration | 4.7 KB |

---

## Role Structure (10 Roles)

### Administrative (1)
- `ADMIN` - System administrator with full access

### Legal (5)
- `SOCIO` - Partner/Director
- `ABOGADO_SENIOR` - Senior Attorney
- `ABOGADO_JUNIOR` - Junior Attorney
- `PROCURADOR` - Procedural Attorney (NEW)
- `PASANTE` - Intern/Law Student

### Support (2)
- `SECRETARIA` - Secretary/Administrative
- `CONTROLLER` - Financial Controller (NEW)

### External (1)
- `CLIENTE` - Client Portal Access (NEW)

### Business Development (1)
- `MARKETING_BD` - Marketing & BD (NEW)

---

## Permission Structure (45+ Permissions)

### Format
- **Contract Format:** `resource:action:scope` (namespace)
- **Backend Format:** `RESOURCE_ACTION_SCOPE` (UPPER_SNAKE_CASE)
- **Example:** `expediente:create` ↔ `EXPEDIENTE_CREATE`

### Resource Categories

| Category | Permissions | Count |
|----------|-------------|-------|
| Expedientes | create, read, update, delete, read:all, read:own, read:assigned, export, import | 9 |
| Clientes | create, read, update, delete, read:all, read:own, export | 7 |
| Facturas | create, read, update, delete, send, read:all, read:own, approve | 8 |
| Time Tracking | create, read, update, delete, read:all, approve | 6 |
| Documentos | create, read, update, delete, encrypt, decrypt, sign, share | 8 |
| Usuarios | create, read, update, delete, read:all, manage:roles, manage:permissions | 7 |
| CRM | view, opportunity:crud, conflict:check | 7 |
| Dashboard | view, admin, analytics:view, analytics:financial, analytics:legal | 5 |
| Firmas | request, void | 2 |
| System | search:all, audit:view, settings:manage | 3 |

---

## Transformation Examples

### Permission Transformation
```typescript
// Frontend → Backend
permissionToBackend(Permission.EXPEDIENTE_CREATE)
// Result: 'EXPEDIENTE_CREATE'

permissionToBackend(Permission.EXPEDIENTE_READ_ALL)
// Result: 'EXPEDIENTE_READ_ALL'

// Backend → Frontend
permissionToFrontend('EXPEDIENTE_CREATE')
// Result: Permission.EXPEDIENTE_CREATE ('expediente:create')

permissionToFrontend('EXPEDIENTE_READ_ALL')
// Result: Permission.EXPEDIENTE_READ_ALL ('expediente:read:all')
```

### Role Transformation
```typescript
// Both directions (roles are already UPPER_SNAKE)
roleToBackend(UserRole.ADMIN)        // 'ADMIN'
roleToFrontend('ADMIN')              // UserRole.ADMIN
```

---

## Default Permissions Matrix

Each role has a predefined set of default permissions:

| Role | Permission Count | Key Capabilities |
|------|-----------------|------------------|
| ADMIN | 45+ | Full system access |
| SOCIO | 40+ | User management, full case access, analytics |
| ABOGADO_SENIOR | 25+ | Case management, documents, CRM, time tracking |
| ABOGADO_JUNIOR | 15+ | Own cases only, basic documents, time tracking |
| PROCURADOR | 5 | Assigned cases only, procedural documents |
| PASANTE | 8 | Read assigned, time tracking |
| SECRETARIA | 15+ | Client management, invoices, documents |
| CONTROLLER | 10 | Invoices, time tracking approval, financial analytics |
| CLIENTE | 4 | Own cases only, shared documents |
| MARKETING_BD | 12 | Full CRM access, opportunity management |

---

## Integration Path

### Backend Integration
```typescript
// Update User.ts to re-export
export { UserRole, Permission } from '../shared/contracts/rbac';

// Update auth.service.ts to use RoleDefaultPermissions
import { RoleDefaultPermissions } from '../shared/contracts/rbac';

generateRolePermissions(rol: UserRole): Permission[] {
  return RoleDefaultPermissions[rol] || [];
}
```

### Frontend Integration
```typescript
// Import from shared contracts
import { 
  UserRole, 
  Permission,
  RoleDisplayMapping,
  permissionToFrontend 
} from '../../../server/src/shared/contracts';

// Use for UI display
const roleLabel = RoleDisplayMapping[UserRole.ABOGADO_SENIOR].label;
// "Abogado Senior"
```

---

## Backward Compatibility

✅ **Fully backward compatible**

- Backend storage format unchanged (UPPER_SNAKE_CASE)
- Existing roles remain valid
- Existing permissions remain valid
- No database migration required for basic integration

---

## Next Steps

1. **Backend Team:** Review `IMPLEMENTATION_GUIDE.md` for integration steps
2. **Frontend Team:** Import from `server/src/shared/contracts/rbac.ts`
3. **QA Team:** Verify transformation functions with test cases
4. **DevOps:** No infrastructure changes required

---

## Files Created

```
server/src/shared/
├── contracts/
│   ├── rbac.ts                 # Main contract (664 lines)
│   └── index.ts                # Module exports (15 lines)
├── README.md                   # Usage documentation
└── IMPLEMENTATION_GUIDE.md     # Integration guide
```

---

**END OF SUMMARY**
