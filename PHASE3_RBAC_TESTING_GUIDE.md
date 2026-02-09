# Phase 3 - RBAC Permissions Testing Guide

**Testing Date:** 2026-02-06
**Roles to Test:** 6 (ADMIN, SOCIO, ABOGADO_SENIOR, ABOGADO_JUNIOR, SECRETARIA, MARKETING)
**Permissions to Test:** 7 CRM-specific permissions

---

## Permission Matrix

| Role              | CRM_VIEW | CLIENTE_CREATE | CLIENTE_UPDATE | CLIENTE_DELETE | OPPORTUNITY_CREATE | CONFLICT_CHECK | CONFLICT_APPROVE |
|-------------------|----------|----------------|----------------|----------------|-------------------|---------------|------------------|
| ADMIN             | ✅        | ✅              | ✅              | ✅              | ✅                 | ✅             | ✅                |
| SOCIO             | ✅        | ✅              | ✅              | ✅              | ✅                 | ✅             | ✅                |
| ABOGADO_SENIOR    | ✅        | ✅              | ✅              | ❌              | ✅                 | ✅             | ❌                |
| ABOGADO_JUNIOR    | ✅        | ❌              | ❌              | ❌              | ❌                 | ✅             | ❌                |
| SECRETARIA        | ✅        | ✅              | ✅              | ❌              | ❌                 | ✅             | ❌                |
| MARKETING         | ✅        | ✅              | ✅              | ❌              | ✅                 | ✅             | ❌                |
| CLIENTE_EXTERNO   | ❌        | ❌              | ❌              | ❌              | ❌                 | ❌             | ❌                |

---

## Test Users Setup

### Create Test Users

Before testing, ensure these test users exist in the database:

```bash
# Login as ADMIN and create test users via API or seed script

POST /api/users
```

**Test User Credentials:**

1. **ADMIN**
   - Email: `admin@lexerp.com`
   - Password: `admin123`
   - Role: ADMIN

2. **SOCIO**
   - Email: `socio@lexerp.com`
   - Password: `socio123`
   - Role: SOCIO

3. **ABOGADO_SENIOR**
   - Email: `senior@lexerp.com`
   - Password: `senior123`
   - Role: ABOGADO_SENIOR

4. **ABOGADO_JUNIOR**
   - Email: `junior@lexerp.com`
   - Password: `junior123`
   - Role: ABOGADO_JUNIOR

5. **SECRETARIA**
   - Email: `secretaria@lexerp.com`
   - Password: `secretaria123`
   - Role: SECRETARIA

6. **MARKETING**
   - Email: `marketing@lexerp.com`
   - Password: `marketing123`
   - Role: MARKETING

7. **CLIENTE_EXTERNO**
   - Email: `cliente@example.com`
   - Password: `cliente123`
   - Role: CLIENTE_EXTERNO

---

## Testing Methodology

### Backend API Testing

For each role, test via Postman/curl:

1. Login to get auth token
2. Attempt each endpoint
3. Verify expected HTTP status code:
   - ✅ Expected: 200/201 (Success)
   - ❌ Expected: 403 (Forbidden)
   - 401 (Unauthorized) = Auth token missing/invalid

### Frontend UI Testing

For each role, test via browser:

1. Login to web app
2. Navigate to CRM pages
3. Verify UI elements shown/hidden based on permissions
4. Attempt restricted actions
5. Verify appropriate error messages

---

## ROLE 1: ADMIN (Full Access)

**Expected:** ✅ All CRM permissions granted

### Backend Tests

```bash
# Login as ADMIN
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@lexerp.com","password":"admin123"}' \
  | jq -r '.token')

# Test CRM_VIEW
curl -X GET http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

# Test CLIENTE_CREATE
curl -X POST http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tipo":"persona_fisica","nombre":"Test","apellidos":"Admin","nif":"11111111A","origen":"web"}'
# ✅ Expected: 201 Created

# Test CLIENTE_UPDATE
curl -X PUT http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"updated@test.com"}'
# ✅ Expected: 200 OK

# Test CLIENTE_DELETE
curl -X DELETE http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

# Test OPPORTUNITY_CREATE
curl -X POST http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteId":"[ID]","titulo":"Test","tipo":"civil","valorEstimado":1000,"probabilidad":50,"abogadoAsignado":"[USER_ID]","fuente":"web"}'
# ✅ Expected: 201 Created

# Test CONFLICT_CHECK
curl -X POST http://localhost:3000/api/crm/conflict-check \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteNuevo":{"nombre":"Test","apellidos":"Conflict","nif":"22222222B"}}'
# ✅ Expected: 200 OK

# Test CONFLICT_APPROVE
curl -X PUT http://localhost:3000/api/crm/conflict-check/[CHECK_ID]/approve \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"comentarios":"Admin approval test"}'
# ✅ Expected: 200 OK
```

### Frontend Tests

1. Login as ADMIN
2. Navigate to `/crm/clientes`
   - ✅ Verify: "Nuevo Cliente" button visible
3. Navigate to `/crm/clientes/nuevo`
   - ✅ Verify: Can access page
   - ✅ Verify: Can create cliente
4. View cliente detail
   - ✅ Verify: "Editar" button visible
   - ✅ Verify: Can edit cliente
   - ✅ Verify: Can delete cliente (button visible)
5. Navigate to `/crm/oportunidades`
   - ✅ Verify: "Nueva Oportunidad" button visible
   - ✅ Verify: Can create oportunidad
6. Navigate to `/crm/conflictos/check`
   - ✅ Verify: Can execute conflict check
7. View conflict check results (with conflict)
   - ✅ Verify: "Aprobar Conflicto" button visible
   - ✅ Verify: Can approve conflict

**✅ RESULT: ADMIN has full access to all CRM features**

---

## ROLE 2: SOCIO (Full Access)

**Expected:** ✅ All CRM permissions granted (same as ADMIN for CRM)

### Backend Tests

```bash
# Login as SOCIO
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"socio@lexerp.com","password":"socio123"}' \
  | jq -r '.token')

# Run same tests as ADMIN
# All should return ✅ 200/201
```

### Frontend Tests

Same as ADMIN tests - all should pass.

**✅ RESULT: SOCIO has full access to all CRM features**

---

## ROLE 3: ABOGADO_SENIOR (Most Access, No Delete)

**Expected:**
- ✅ CRM_VIEW, CLIENTE_CREATE, CLIENTE_UPDATE, OPPORTUNITY_CREATE, CONFLICT_CHECK
- ❌ CLIENTE_DELETE, CONFLICT_APPROVE

### Backend Tests

```bash
# Login as ABOGADO_SENIOR
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"senior@lexerp.com","password":"senior123"}' \
  | jq -r '.token')

# Test CRM_VIEW
curl -X GET http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

# Test CLIENTE_CREATE
curl -X POST http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tipo":"persona_fisica","nombre":"Test","apellidos":"Senior","nif":"33333333C","origen":"web"}'
# ✅ Expected: 201 Created

# Test CLIENTE_UPDATE
curl -X PUT http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"senior@test.com"}'
# ✅ Expected: 200 OK

# Test CLIENTE_DELETE
curl -X DELETE http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN"
# ❌ Expected: 403 Forbidden

# Test OPPORTUNITY_CREATE
curl -X POST http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteId":"[ID]","titulo":"Test Senior","tipo":"civil","valorEstimado":1000,"probabilidad":50,"abogadoAsignado":"[USER_ID]","fuente":"web"}'
# ✅ Expected: 201 Created

# Test CONFLICT_CHECK
curl -X POST http://localhost:3000/api/crm/conflict-check \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteNuevo":{"nombre":"Test","apellidos":"Senior","nif":"44444444D"}}'
# ✅ Expected: 200 OK

# Test CONFLICT_APPROVE
curl -X PUT http://localhost:3000/api/crm/conflict-check/[CHECK_ID]/approve \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"comentarios":"Attempting approval"}'
# ❌ Expected: 403 Forbidden
```

### Frontend Tests

1. Login as ABOGADO_SENIOR
2. Navigate to `/crm/clientes`
   - ✅ Verify: "Nuevo Cliente" button visible
3. Create cliente
   - ✅ Verify: Can create successfully
4. View cliente detail
   - ✅ Verify: "Editar" button visible
   - ❌ Verify: Delete button hidden or disabled
   - Try to delete via API → Should fail with 403
5. Navigate to `/crm/oportunidades`
   - ✅ Verify: "Nueva Oportunidad" button visible
   - ✅ Verify: Can create oportunidad
6. Navigate to `/crm/conflictos/check`
   - ✅ Verify: Can execute check
7. View conflict results (with conflict)
   - ❌ Verify: "Aprobar Conflicto" button hidden
   - ❌ Verify: Cannot approve via UI

**✅ RESULT: ABOGADO_SENIOR cannot delete clientes or approve conflicts**

---

## ROLE 4: ABOGADO_JUNIOR (Read-Only + Conflict Check)

**Expected:**
- ✅ CRM_VIEW, CONFLICT_CHECK
- ❌ CLIENTE_CREATE, CLIENTE_UPDATE, CLIENTE_DELETE, OPPORTUNITY_CREATE, CONFLICT_APPROVE

### Backend Tests

```bash
# Login as ABOGADO_JUNIOR
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"junior@lexerp.com","password":"junior123"}' \
  | jq -r '.token')

# Test CRM_VIEW
curl -X GET http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

curl -X GET http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

# Test CLIENTE_CREATE
curl -X POST http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tipo":"persona_fisica","nombre":"Test","apellidos":"Junior","nif":"55555555E","origen":"web"}'
# ❌ Expected: 403 Forbidden

# Test CLIENTE_UPDATE
curl -X PUT http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"junior@test.com"}'
# ❌ Expected: 403 Forbidden

# Test CLIENTE_DELETE
curl -X DELETE http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN"
# ❌ Expected: 403 Forbidden

# Test OPPORTUNITY_CREATE
curl -X POST http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteId":"[ID]","titulo":"Test","tipo":"civil","valorEstimado":1000,"probabilidad":50,"abogadoAsignado":"[USER_ID]","fuente":"web"}'
# ❌ Expected: 403 Forbidden

# Test CONFLICT_CHECK
curl -X POST http://localhost:3000/api/crm/conflict-check \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteNuevo":{"nombre":"Test","apellidos":"Junior","nif":"66666666F"}}'
# ✅ Expected: 200 OK

# Test CONFLICT_APPROVE
curl -X PUT http://localhost:3000/api/crm/conflict-check/[CHECK_ID]/approve \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"comentarios":"Attempting approval"}'
# ❌ Expected: 403 Forbidden
```

### Frontend Tests

1. Login as ABOGADO_JUNIOR
2. Navigate to `/crm/clientes`
   - ✅ Verify: Can view list
   - ❌ Verify: "Nuevo Cliente" button hidden
3. Try to navigate to `/crm/clientes/nuevo` directly
   - ❌ Verify: 403 error or redirect
4. View cliente detail
   - ✅ Verify: Can view all information
   - ❌ Verify: "Editar" button hidden
   - ❌ Verify: Cannot access edit page
5. Navigate to `/crm/oportunidades`
   - ✅ Verify: Can view Kanban
   - ❌ Verify: "Nueva Oportunidad" button hidden
6. Try to navigate to `/crm/oportunidades/nueva`
   - ❌ Verify: 403 error or redirect
7. Navigate to `/crm/conflictos/check`
   - ✅ Verify: Can execute conflict check
8. View conflict results
   - ❌ Verify: Cannot approve conflicts

**✅ RESULT: ABOGADO_JUNIOR has read-only access + conflict check**

---

## ROLE 5: SECRETARIA (Cliente Management, No Opportunities)

**Expected:**
- ✅ CRM_VIEW, CLIENTE_CREATE, CLIENTE_UPDATE, CONFLICT_CHECK
- ❌ CLIENTE_DELETE, OPPORTUNITY_CREATE, CONFLICT_APPROVE

### Backend Tests

```bash
# Login as SECRETARIA
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"secretaria@lexerp.com","password":"secretaria123"}' \
  | jq -r '.token')

# Test CRM_VIEW
curl -X GET http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

# Test CLIENTE_CREATE
curl -X POST http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tipo":"persona_fisica","nombre":"Test","apellidos":"Secretaria","nif":"77777777G","origen":"web"}'
# ✅ Expected: 201 Created

# Test CLIENTE_UPDATE
curl -X PUT http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"secretaria@test.com"}'
# ✅ Expected: 200 OK

# Test CLIENTE_DELETE
curl -X DELETE http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN"
# ❌ Expected: 403 Forbidden

# Test OPPORTUNITY_CREATE
curl -X POST http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteId":"[ID]","titulo":"Test","tipo":"civil","valorEstimado":1000,"probabilidad":50,"abogadoAsignado":"[USER_ID]","fuente":"web"}'
# ❌ Expected: 403 Forbidden

# Test CONFLICT_CHECK
curl -X POST http://localhost:3000/api/crm/conflict-check \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteNuevo":{"nombre":"Test","apellidos":"Secretaria","nif":"88888888H"}}'
# ✅ Expected: 200 OK

# Test CONFLICT_APPROVE
curl -X PUT http://localhost:3000/api/crm/conflict-check/[CHECK_ID]/approve \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"comentarios":"Attempting approval"}'
# ❌ Expected: 403 Forbidden
```

### Frontend Tests

1. Login as SECRETARIA
2. Navigate to `/crm/clientes`
   - ✅ Verify: "Nuevo Cliente" button visible
   - ✅ Verify: Can create cliente
3. View cliente detail
   - ✅ Verify: "Editar" button visible
   - ✅ Verify: Can update cliente
   - ❌ Verify: Delete button hidden
4. Navigate to `/crm/oportunidades`
   - ✅ Verify: Can view Kanban
   - ❌ Verify: "Nueva Oportunidad" button hidden
5. Try `/crm/oportunidades/nueva`
   - ❌ Verify: 403 or redirect
6. On cliente detail, click "Nueva Oportunidad"
   - ❌ Verify: Button hidden or 403
7. Navigate to `/crm/conflictos/check`
   - ✅ Verify: Can execute check
8. View results
   - ❌ Verify: Cannot approve

**✅ RESULT: SECRETARIA can manage clientes but not oportunidades**

---

## ROLE 6: MARKETING (Full CRM except Delete/Approve)

**Expected:**
- ✅ CRM_VIEW, CLIENTE_CREATE, CLIENTE_UPDATE, OPPORTUNITY_CREATE, CONFLICT_CHECK
- ❌ CLIENTE_DELETE, CONFLICT_APPROVE

### Backend Tests

```bash
# Login as MARKETING
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"marketing@lexerp.com","password":"marketing123"}' \
  | jq -r '.token')

# Test CRM_VIEW
curl -X GET http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

curl -X GET http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN"
# ✅ Expected: 200 OK

# Test CLIENTE_CREATE
curl -X POST http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tipo":"persona_fisica","nombre":"Test","apellidos":"Marketing","nif":"99999999J","origen":"publicidad"}'
# ✅ Expected: 201 Created

# Test CLIENTE_UPDATE
curl -X PUT http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"marketing@test.com"}'
# ✅ Expected: 200 OK

# Test CLIENTE_DELETE
curl -X DELETE http://localhost:3000/api/clientes/[ID] \
  -H "Authorization: Bearer $TOKEN"
# ❌ Expected: 403 Forbidden

# Test OPPORTUNITY_CREATE
curl -X POST http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteId":"[ID]","titulo":"Marketing Lead","tipo":"civil","valorEstimado":5000,"probabilidad":60,"abogadoAsignado":"[USER_ID]","fuente":"publicidad"}'
# ✅ Expected: 201 Created

# Test CONFLICT_CHECK
curl -X POST http://localhost:3000/api/crm/conflict-check \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clienteNuevo":{"nombre":"Test","apellidos":"Marketing","nif":"10101010K"}}'
# ✅ Expected: 200 OK

# Test CONFLICT_APPROVE
curl -X PUT http://localhost:3000/api/crm/conflict-check/[CHECK_ID]/approve \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"comentarios":"Attempting approval"}'
# ❌ Expected: 403 Forbidden
```

### Frontend Tests

1. Login as MARKETING
2. Navigate to `/crm/clientes`
   - ✅ Verify: "Nuevo Cliente" button visible
   - ✅ Verify: Can create cliente
3. View cliente detail
   - ✅ Verify: "Editar" button visible
   - ✅ Verify: Can update cliente
   - ❌ Verify: Delete button hidden
4. Navigate to `/crm/oportunidades`
   - ✅ Verify: "Nueva Oportunidad" button visible
   - ✅ Verify: Can create oportunidad
   - ✅ Verify: Can move through pipeline
5. Navigate to `/crm/conflictos/check`
   - ✅ Verify: Can execute check
6. View results (with conflict)
   - ❌ Verify: "Aprobar" button hidden

**✅ RESULT: MARKETING has full CRM access except delete and approve**

---

## ROLE 7: CLIENTE_EXTERNO (No Access)

**Expected:** ❌ All CRM permissions denied

### Backend Tests

```bash
# Login as CLIENTE_EXTERNO
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"cliente@example.com","password":"cliente123"}' \
  | jq -r '.token')

# Test CRM_VIEW
curl -X GET http://localhost:3000/api/clientes \
  -H "Authorization: Bearer $TOKEN"
# ❌ Expected: 403 Forbidden

curl -X GET http://localhost:3000/api/crm/oportunidades \
  -H "Authorization: Bearer $TOKEN"
# ❌ Expected: 403 Forbidden

# All other endpoints should also return 403
```

### Frontend Tests

1. Login as CLIENTE_EXTERNO
2. Navigate to `/crm/clientes`
   - ❌ Verify: 403 error or redirect to dashboard
3. Navigate to `/crm/oportunidades`
   - ❌ Verify: 403 error or redirect
4. Navigate to `/crm/conflictos/check`
   - ❌ Verify: 403 error or redirect
5. Verify: CRM menu items hidden in navigation

**✅ RESULT: CLIENTE_EXTERNO has no CRM access**

---

## Permission-Specific Tests

### Permission: CRM_VIEW

**Granted to:** ADMIN, SOCIO, ABOGADO_SENIOR, ABOGADO_JUNIOR, SECRETARIA, MARKETING

**Tests:**
- [ ] Can access `/crm/clientes` page
- [ ] Can access `/crm/oportunidades` page
- [ ] Can view cliente detail pages
- [ ] Can view oportunidad detail pages
- [ ] Can see CRM menu in navigation

**Denied to:** CLIENTE_EXTERNO

**Tests:**
- [ ] Cannot access any CRM pages (403)
- [ ] CRM menu hidden in navigation

---

### Permission: CLIENTE_CREATE

**Granted to:** ADMIN, SOCIO, ABOGADO_SENIOR, SECRETARIA, MARKETING

**Tests:**
- [ ] "Nuevo Cliente" button visible on list page
- [ ] Can access `/crm/clientes/nuevo` page
- [ ] POST /api/clientes succeeds (201)
- [ ] Can create persona física
- [ ] Can create persona jurídica

**Denied to:** ABOGADO_JUNIOR, CLIENTE_EXTERNO

**Tests:**
- [ ] "Nuevo Cliente" button hidden
- [ ] Navigating to `/crm/clientes/nuevo` returns 403
- [ ] POST /api/clientes returns 403

---

### Permission: CLIENTE_UPDATE

**Granted to:** ADMIN, SOCIO, ABOGADO_SENIOR, SECRETARIA, MARKETING

**Tests:**
- [ ] "Editar" button visible on cliente detail
- [ ] Can access `/crm/clientes/:id/editar` page
- [ ] PUT /api/clientes/:id succeeds (200)
- [ ] Can update all editable fields

**Denied to:** ABOGADO_JUNIOR, CLIENTE_EXTERNO

**Tests:**
- [ ] "Editar" button hidden
- [ ] Navigating to edit page returns 403
- [ ] PUT /api/clientes/:id returns 403

---

### Permission: CLIENTE_DELETE

**Granted to:** ADMIN, SOCIO

**Tests:**
- [ ] Delete button/option visible
- [ ] DELETE /api/clientes/:id succeeds (200)
- [ ] Cliente estado changed to "inactivo"

**Denied to:** ABOGADO_SENIOR, ABOGADO_JUNIOR, SECRETARIA, MARKETING, CLIENTE_EXTERNO

**Tests:**
- [ ] Delete button/option hidden
- [ ] DELETE /api/clientes/:id returns 403

---

### Permission: OPPORTUNITY_CREATE

**Granted to:** ADMIN, SOCIO, ABOGADO_SENIOR, MARKETING

**Tests:**
- [ ] "Nueva Oportunidad" button visible
- [ ] Can access `/crm/oportunidades/nueva` page
- [ ] POST /api/crm/oportunidades succeeds (201)
- [ ] "Nueva Oportunidad" button visible on cliente detail

**Denied to:** ABOGADO_JUNIOR, SECRETARIA, CLIENTE_EXTERNO

**Tests:**
- [ ] "Nueva Oportunidad" button hidden
- [ ] Navigating to nueva page returns 403
- [ ] POST /api/crm/oportunidades returns 403

---

### Permission: CONFLICT_CHECK

**Granted to:** All except CLIENTE_EXTERNO

**Tests:**
- [ ] Can access `/crm/conflictos/check` page
- [ ] POST /api/crm/conflict-check succeeds (200)
- [ ] Can view results page

**Denied to:** CLIENTE_EXTERNO

**Tests:**
- [ ] Cannot access check page (403)
- [ ] POST /api/crm/conflict-check returns 403

---

### Permission: CONFLICT_APPROVE

**Granted to:** ADMIN, SOCIO

**Tests:**
- [ ] "Aprobar Conflicto" button visible on results page
- [ ] Approval form shown
- [ ] PUT /api/crm/conflict-check/:id/approve succeeds (200)

**Denied to:** ABOGADO_SENIOR, ABOGADO_JUNIOR, SECRETARIA, MARKETING, CLIENTE_EXTERNO

**Tests:**
- [ ] "Aprobar Conflicto" button hidden
- [ ] PUT /api/crm/conflict-check/:id/approve returns 403

---

## Edge Cases & Security Tests

### Test 1: Token Tampering
1. Login as ABOGADO_JUNIOR
2. Get auth token
3. Attempt to modify token claims (change role to ADMIN)
4. Try to access restricted endpoint
5. ✅ Verify: 401 Unauthorized (invalid token)

### Test 2: Direct URL Access
1. Login as ABOGADO_JUNIOR
2. Directly navigate to `/crm/clientes/nuevo` (restricted)
3. ✅ Verify: 403 Forbidden or redirect
4. ✅ Verify: Error message shown

### Test 3: API Endpoint Enumeration
1. Login as ABOGADO_JUNIOR
2. Try all restricted endpoints systematically
3. ✅ Verify: All return 403 (not 404)
4. ✅ Verify: No sensitive data leaked in errors

### Test 4: Session Expiration
1. Login as any user
2. Wait for token to expire (or manually expire)
3. Try to access CRM page
4. ✅ Verify: Redirect to login
5. ✅ Verify: Session cleared

### Test 5: Permission Inheritance
1. Verify SOCIO has same permissions as ADMIN for CRM
2. Verify ABOGADO_SENIOR doesn't inherit ADMIN delete permission
3. ✅ Verify: No unintended permission escalation

### Test 6: Missing Authorization Header
1. Make API request without Authorization header
2. ✅ Verify: 401 Unauthorized
3. ✅ Verify: Clear error message

### Test 7: Invalid Role
1. Attempt to create user with invalid role via API
2. ✅ Verify: 400 Bad Request
3. ✅ Verify: Role validation enforced

---

## Test Execution Checklist

### Backend API Tests
- [ ] Test all 7 roles against all 7 CRM permissions
- [ ] Verify 200/201 for granted permissions
- [ ] Verify 403 for denied permissions
- [ ] Test all 18 CRM endpoints
- [ ] Test edge cases (token tampering, missing auth, etc.)

### Frontend UI Tests
- [ ] Login as each role
- [ ] Verify button visibility matches permissions
- [ ] Verify page access matches permissions
- [ ] Test direct URL navigation to restricted pages
- [ ] Verify error messages appropriate

### Security Tests
- [ ] No sensitive data in 403 error responses
- [ ] Tokens properly validated
- [ ] No permission bypasses via client-side manipulation
- [ ] CORS properly configured
- [ ] Rate limiting enforced

---

## Expected Test Duration

- **Backend Tests (7 roles × 7 permissions):** 2 hours
- **Frontend Tests (7 roles × 9 pages):** 2 hours
- **Edge Cases & Security:** 1 hour
- **Total:** ~5 hours

---

## Success Criteria

✅ All 7 roles tested
✅ Permission matrix verified 100% accurate
✅ No unauthorized access possible
✅ UI correctly hides/shows elements based on permissions
✅ API returns correct HTTP status codes
✅ Error messages appropriate and not leaking sensitive info
✅ No security vulnerabilities found

---

## Reporting

### Create Test Report

After testing, document:

1. **Test Summary:**
   - Total tests: X
   - Passed: X
   - Failed: X

2. **Failures (if any):**
   - Role: X
   - Permission: X
   - Expected: X
   - Actual: X
   - Steps to reproduce

3. **Security Issues (if any):**
   - Severity: High/Medium/Low
   - Description
   - Affected roles
   - Recommendation

4. **Sign-off:**
   - Tester name
   - Date
   - Approval (if all pass)

---

## Next Steps After Testing

If all tests pass:
- ✅ Mark Phase 3 as **100% Complete**
- Update PHASE3_IMPLEMENTATION_COMPLETE.md
- Proceed to Phase 4 or production deployment

If tests fail:
- Document all failures
- Prioritize fixes (security > functionality > UI)
- Fix issues in code
- Re-test affected areas
- Repeat until all pass
