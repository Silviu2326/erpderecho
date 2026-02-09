# RBAC Contract Implementation Guide

## Overview

This guide explains how to update the existing backend to use the unified RBAC contract.

## Current State vs Target State

| Aspect | Current | Target |
|--------|---------|--------|
| Roles | 6 roles | 10 roles (+4 new) |
| Permissions | Basic (20) | Expanded (45+) |
| Format | UPPER_SNAKE_CASE | UPPER_SNAKE_CASE (backward compatible) |
| Source | `models/User.ts` | `shared/contracts/rbac.ts` |

## Implementation Steps

### Step 1: Re-export from User Model

Update `server/src/models/User.ts` to re-export from the contract:

```typescript
// server/src/models/User.ts
import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// Import from unified contract
import { 
  UserRole, 
  Permission,
  RoleDefaultPermissions,
  permissionToBackend 
} from '../shared/contracts/rbac';

// Re-export for backward compatibility
export { UserRole, Permission } from '../shared/contracts/rbac';

// Rest of the file remains the same...
```

### Step 2: Update Auth Service

Update `server/src/services/auth.service.ts` to use `RoleDefaultPermissions`:

```typescript
// server/src/services/auth.service.ts
import { 
  User, 
  IUser, 
  UserRole, 
  Permission 
} from '../models/User';
import { 
  RoleDefaultPermissions,
  permissionToBackend 
} from '../shared/contracts/rbac';

class AuthService {
  /**
   * Generate role-based permissions
   * Uses the unified RoleDefaultPermissions mapping
   */
  generateRolePermissions(rol: UserRole): Permission[] {
    // Use the contract's default permissions
    const permissions = RoleDefaultPermissions[rol] || [];
    
    // Convert to backend format for storage
    return permissions.map(p => permissionToBackend(p) as Permission);
  }
  
  // Rest of the service...
}
```

### Step 3: Update Auth Middleware (Optional)

If needed, add helper functions to middleware:

```typescript
// server/src/middleware/auth.middleware.ts
import { 
  Permission,
  permissionToFrontend 
} from '../shared/contracts/rbac';

// Helper to transform backend permissions to frontend format
export function transformUserPermissions(backendPermissions: string[]): Permission[] {
  return backendPermissions.map(permissionToFrontend);
}
```

### Step 4: Database Migration (If Needed)

If existing users need permission updates:

```typescript
// Migration script example
import { User } from './models/User';
import { RoleDefaultPermissions } from './shared/contracts/rbac';

async function migrateUserPermissions() {
  const users = await User.find({});
  
  for (const user of users) {
    const defaultPermissions = RoleDefaultPermissions[user.rol];
    user.permisos = defaultPermissions.map(p => 
      p.toUpperCase().replace(/:/g, '_')
    );
    await user.save();
  }
}
```

## New Roles Added

| Role | Description | Use Case |
|------|-------------|----------|
| `PROCURADOR` | Limited procedural access | External attorneys for specific cases |
| `CLIENTE` | Client portal access | External clients view their cases |
| `CONTROLLER` | Financial management | Finance team, billing management |
| `MARKETING_BD` | Business development | Marketing team, CRM management |

## New Permissions Added

### Scoped Permissions

| Permission | Description |
|------------|-------------|
| `*_READ_ALL` | Read all records (admin/supervisor) |
| `*_READ_OWN` | Read only own records |
| `*_READ_ASSIGNED` | Read assigned records |

### New Permission Categories

| Category | Permissions |
|----------|-------------|
| Time Tracking | `TIME_ENTRY_*` |
| CRM | `CRM_VIEW`, `OPPORTUNITY_*`, `CONFLICT_CHECK` |
| Analytics | `ANALYTICS_*` |
| Audit | `AUDIT_VIEW` |
| Settings | `SETTINGS_MANAGE` |

## Testing Checklist

- [ ] All 10 roles can be assigned to users
- [ ] Default permissions are correctly generated for each role
- [ ] Existing users continue to work (backward compatibility)
- [ ] New scoped permissions work correctly
- [ ] API responses include correct permission format

## Rollback Plan

If issues arise:

1. Keep old `generateRolePermissions()` code commented
2. Revert to old switch statement if needed
3. Database format remains the same (no migration needed for rollback)

## Benefits of This Implementation

1. **Single Source of Truth**: One contract for backend and frontend
2. **Type Safety**: Full TypeScript support across the stack
3. **Maintainability**: Changes in one place propagate everywhere
4. **Documentation**: Self-documenting through TypeScript types
5. **Backward Compatible**: Existing database format preserved
