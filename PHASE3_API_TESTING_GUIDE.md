# Phase 3 - CRM API Testing Guide

**Testing Date:** 2026-02-06
**Total Endpoints:** 18
**Base URL:** `http://localhost:3000/api`

---

## Prerequisites

1. **Start Backend Server:**
   ```bash
   cd server
   npm run dev
   ```
   Server should be running on `http://localhost:3000`

2. **Get Auth Token:**
   ```bash
   # Login as ADMIN
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@lexerp.com","password":"admin123"}'
   ```
   Copy the `token` from response and use in subsequent requests as:
   ```
   Authorization: Bearer <token>
   ```

---

## CLIENTES MODULE (7 endpoints)

### 1. GET /api/clientes - List all clientes

**Request:**
```bash
curl -X GET "http://localhost:3000/api/clientes" \
  -H "Authorization: Bearer <token>"
```

**Query Parameters (optional):**
- `busqueda` - Search by name/NIF
- `estado` - Filter by estado (activo/inactivo/potencial)
- `tipo` - Filter by tipo (persona_fisica/persona_juridica)
- `origen` - Filter by origen (referido/web/publicidad/otros)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

**Example with filters:**
```bash
curl -X GET "http://localhost:3000/api/clientes?estado=activo&tipo=persona_fisica&limit=10" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "tipo": "persona_fisica",
      "nombre": "Juan",
      "apellidos": "García López",
      "nif": "12345678A",
      "email": "juan@email.com",
      "estado": "activo",
      "origen": "referido",
      "nombreCompleto": "Juan García López",
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "pages": 5
  }
}
```

---

### 2. GET /api/clientes/:id - Get cliente by ID

**Request:**
```bash
curl -X GET "http://localhost:3000/api/clientes/[CLIENTE_ID]" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "tipo": "persona_fisica",
    "nombre": "Juan",
    "apellidos": "García López",
    "nif": "12345678A",
    "email": "juan@email.com",
    "telefono": "+34612345678",
    "direccion": {
      "calle": "Calle Mayor 123",
      "ciudad": "Madrid",
      "provincia": "Madrid",
      "codigoPostal": "28001",
      "pais": "España"
    },
    "estado": "activo",
    "origen": "referido",
    "valorEstimado": 5000,
    "notasInternas": "Cliente VIP",
    "fechaAlta": "2024-01-15",
    "nombreCompleto": "Juan García López",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  }
}
```

---

### 3. POST /api/clientes - Create cliente (Persona Física)

**Request:**
```bash
curl -X POST "http://localhost:3000/api/clientes" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "tipo": "persona_fisica",
    "nombre": "María",
    "apellidos": "Rodríguez Pérez",
    "nif": "87654321B",
    "email": "maria@email.com",
    "telefono": "+34623456789",
    "direccion": {
      "calle": "Avenida Libertad 45",
      "ciudad": "Barcelona",
      "provincia": "Barcelona",
      "codigoPostal": "08001",
      "pais": "España"
    },
    "origen": "web",
    "valorEstimado": 3000,
    "notasInternas": "Contacto inicial por formulario web"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "tipo": "persona_fisica",
    "nombre": "María",
    "apellidos": "Rodríguez Pérez",
    "nif": "87654321B",
    "nombreCompleto": "María Rodríguez Pérez",
    "estado": "potencial",
    "fechaAlta": "2024-01-20",
    "createdAt": "2024-01-20T15:30:00.000Z"
  },
  "message": "Cliente creado exitosamente"
}
```

---

### 4. POST /api/clientes - Create cliente (Persona Jurídica)

**Request:**
```bash
curl -X POST "http://localhost:3000/api/clientes" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "tipo": "persona_juridica",
    "razonSocial": "Acme Consulting S.L.",
    "nif": "B12345678",
    "email": "info@acme.com",
    "telefono": "+34911234567",
    "direccion": {
      "calle": "Paseo de la Castellana 100",
      "ciudad": "Madrid",
      "provincia": "Madrid",
      "codigoPostal": "28046",
      "pais": "España"
    },
    "origen": "referido",
    "valorEstimado": 15000,
    "notasInternas": "Empresa mediana, necesita asesoría mercantil"
  }'
```

**Validation Tests:**
- Invalid NIF format → Should return 400
- Missing razonSocial for persona_juridica → Should return 400
- Missing nombre for persona_fisica → Should return 400
- Invalid email format → Should return 400

---

### 5. PUT /api/clientes/:id - Update cliente

**Request:**
```bash
curl -X PUT "http://localhost:3000/api/clientes/[CLIENTE_ID]" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nuevo@email.com",
    "telefono": "+34666777888",
    "estado": "activo",
    "valorEstimado": 7500,
    "notasInternas": "Cliente actualizado a activo tras reunión"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "email": "nuevo@email.com",
    "estado": "activo",
    "updatedAt": "2024-01-21T10:00:00.000Z"
  },
  "message": "Cliente actualizado exitosamente"
}
```

**Test Cases:**
- Try to change `tipo` → Should be prevented
- Update with invalid email → Should return 400

---

### 6. DELETE /api/clientes/:id - Soft delete cliente

**Request:**
```bash
curl -X DELETE "http://localhost:3000/api/clientes/[CLIENTE_ID]" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Cliente marcado como inactivo"
}
```

**Note:** This should set `estado: "inactivo"` instead of actually deleting the record.

**Verify:**
```bash
# Check that cliente still exists but with estado=inactivo
curl -X GET "http://localhost:3000/api/clientes/[CLIENTE_ID]" \
  -H "Authorization: Bearer <token>"
```

---

### 7. GET /api/clientes/:id/expedientes - Get cliente's expedientes

**Request:**
```bash
curl -X GET "http://localhost:3000/api/clientes/[CLIENTE_ID]/expedientes" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "numero": "CAS-2024-001",
      "titulo": "Divorcio Contencioso",
      "tipo": "familiar",
      "estado": "activo",
      "createdAt": "2024-01-10T00:00:00.000Z"
    }
  ]
}
```

---

### 8. GET /api/clientes/:id/stats - Get cliente statistics

**Request:**
```bash
curl -X GET "http://localhost:3000/api/clientes/[CLIENTE_ID]/stats" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "totalExpedientes": 5,
    "expedientesActivos": 2,
    "expedientesCompletados": 3,
    "valorTotalFacturado": 12500,
    "ultimaActividad": "2024-01-20T10:00:00.000Z"
  }
}
```

---

## OPORTUNIDADES MODULE (7 endpoints)

### 9. GET /api/crm/oportunidades - List all oportunidades

**Request:**
```bash
curl -X GET "http://localhost:3000/api/crm/oportunidades" \
  -H "Authorization: Bearer <token>"
```

**Query Parameters (optional):**
- `etapa` - Filter by etapa (prospecto/calificado/propuesta/negociacion/ganado/perdido)
- `abogadoAsignado` - Filter by lawyer ID
- `tipo` - Filter by tipo
- `fechaDesde` - Filter by fechaCierreEstimada >= date
- `fechaHasta` - Filter by fechaCierreEstimada <= date

**Example:**
```bash
curl -X GET "http://localhost:3000/api/crm/oportunidades?etapa=prospecto" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "cliente": {
        "id": "...",
        "nombreCompleto": "Juan García López",
        "nif": "12345678A"
      },
      "titulo": "Asesoría Mercantil Expansión",
      "tipo": "mercantil",
      "valorEstimado": 8000,
      "probabilidad": 60,
      "valorPonderado": 4800,
      "etapa": "prospecto",
      "abogadoAsignado": {
        "id": "...",
        "nombre": "Ana",
        "apellidos": "Martínez"
      },
      "fuente": "referido",
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

---

### 10. GET /api/crm/oportunidades/:id - Get oportunidad by ID

**Request:**
```bash
curl -X GET "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "cliente": {
      "id": "...",
      "nombreCompleto": "Juan García López",
      "nif": "12345678A",
      "email": "juan@email.com"
    },
    "titulo": "Asesoría Mercantil Expansión",
    "tipo": "mercantil",
    "valorEstimado": 8000,
    "probabilidad": 60,
    "valorPonderado": 4800,
    "etapa": "calificado",
    "abogadoAsignado": {
      "id": "...",
      "nombre": "Ana",
      "apellidos": "Martínez"
    },
    "fuente": "referido",
    "notas": "Cliente interesado en expandir negocio a Francia",
    "fechaCierreEstimada": "2024-03-15",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-18T14:30:00.000Z"
  }
}
```

---

### 11. POST /api/crm/oportunidades - Create oportunidad

**Request:**
```bash
curl -X POST "http://localhost:3000/api/crm/oportunidades" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "clienteId": "[CLIENTE_ID]",
    "titulo": "Consultoría Laboral Despido",
    "tipo": "laboral",
    "valorEstimado": 4500,
    "probabilidad": 75,
    "abogadoAsignado": "[USER_ID]",
    "fuente": "web",
    "notas": "Empresa necesita asesoría urgente sobre despido colectivo",
    "fechaCierreEstimada": "2024-02-28"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "titulo": "Consultoría Laboral Despido",
    "etapa": "prospecto",
    "valorPonderado": 3375,
    "createdAt": "2024-01-20T16:00:00.000Z"
  },
  "message": "Oportunidad creada exitosamente"
}
```

**Validation Tests:**
- Missing clienteId → Should return 400
- Invalid probabilidad (>100 or <0) → Should return 400
- Invalid valorEstimado (<0) → Should return 400

---

### 12. PUT /api/crm/oportunidades/:id - Update oportunidad

**Request:**
```bash
curl -X PUT "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "probabilidad": 85,
    "valorEstimado": 5000,
    "notas": "Cliente muy interesado tras reunión inicial"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "probabilidad": 85,
    "valorEstimado": 5000,
    "valorPonderado": 4250,
    "updatedAt": "2024-01-21T11:00:00.000Z"
  },
  "message": "Oportunidad actualizada exitosamente"
}
```

---

### 13. PATCH /api/crm/oportunidades/:id/etapa - Change stage

**Request (normal stage change):**
```bash
curl -X PATCH "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/etapa" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "nuevaEtapa": "propuesta"
  }'
```

**Request (to "perdido" - requires reason):**
```bash
curl -X PATCH "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/etapa" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "nuevaEtapa": "perdido",
    "razonPerdida": "Cliente eligió otro despacho por precio más bajo"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "etapa": "propuesta",
    "updatedAt": "2024-01-22T09:00:00.000Z"
  },
  "message": "Etapa actualizada exitosamente"
}
```

**Test Cases:**
- Move to "perdido" without razonPerdida → Should return 400
- Move to invalid stage → Should return 400

---

### 14. POST /api/crm/oportunidades/:id/convertir - Convert to expediente

**Precondition:** Oportunidad must be in etapa "ganado"

**Request:**
```bash
curl -X POST "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/convertir" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "oportunidad": {
      "id": "...",
      "expedienteCreado": "[EXPEDIENTE_ID]"
    },
    "expediente": {
      "id": "[EXPEDIENTE_ID]",
      "numero": "CAS-2024-025",
      "titulo": "Consultoría Laboral Despido",
      "tipo": "laboral",
      "cliente": "...",
      "abogadoResponsable": "..."
    }
  },
  "message": "Oportunidad convertida a expediente exitosamente"
}
```

**Test Cases:**
- Try to convert oportunidad not in "ganado" → Should return 400
- Try to convert already converted oportunidad → Should return 400

---

### 15. GET /api/crm/oportunidades/stats - Get pipeline statistics

**Request:**
```bash
curl -X GET "http://localhost:3000/api/crm/oportunidades/stats" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "totalOportunidades": 45,
    "porEtapa": {
      "prospecto": 12,
      "calificado": 8,
      "propuesta": 5,
      "negociacion": 3,
      "ganado": 10,
      "perdido": 7
    },
    "forecastPonderado": 125000,
    "tasaConversion": 22.2,
    "valorGanadoMesActual": 45000,
    "valorPromedioOportunidad": 5000
  }
}
```

---

## CONFLICT CHECK MODULE (4 endpoints)

### 16. POST /api/crm/conflict-check - Execute conflict check

**Request (cliente nuevo only):**
```bash
curl -X POST "http://localhost:3000/api/crm/conflict-check" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "clienteNuevo": {
      "nombre": "Pedro",
      "apellidos": "González Sánchez",
      "nif": "11223344C",
      "email": "pedro@email.com"
    }
  }'
```

**Request (with contraparte):**
```bash
curl -X POST "http://localhost:3000/api/crm/conflict-check" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "clienteNuevo": {
      "nombre": "Pedro",
      "apellidos": "González Sánchez",
      "nif": "11223344C",
      "email": "pedro@email.com"
    },
    "contraparteNuevo": {
      "nombre": "María",
      "apellidos": "Rodríguez Pérez",
      "nif": "87654321B"
    }
  }'
```

**Expected Response (sin conflicto):**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "clienteNuevo": {
      "nombre": "Pedro",
      "apellidos": "González Sánchez",
      "nif": "11223344C",
      "email": "pedro@email.com"
    },
    "resultado": "sin_conflicto",
    "conflictosEncontrados": [],
    "aprobado": false,
    "createdAt": "2024-01-22T10:00:00.000Z"
  },
  "message": "Verificación completada: no se encontraron conflictos"
}
```

**Expected Response (conflicto potencial):**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "resultado": "conflicto_potencial",
    "conflictosEncontrados": [
      {
        "expediente": {
          "id": "...",
          "numero": "CAS-2024-010",
          "titulo": "Divorcio Contencioso",
          "estado": "activo"
        },
        "tipo": "contraparte_actual",
        "coincidencia": "nombre_similar",
        "porcentajeSimilitud": 87,
        "descripcion": "Nombre similar encontrado en contraparte de expediente activo"
      }
    ],
    "aprobado": false,
    "createdAt": "2024-01-22T10:00:00.000Z"
  },
  "message": "Verificación completada: se encontraron conflictos potenciales"
}
```

**Test Cases:**
1. Check with existing cliente NIF → Should return conflicto_confirmado
2. Check with similar name (85%+) → Should return conflicto_potencial
3. Check with completely new data → Should return sin_conflicto
4. Check contraparte against existing cliente → Should detect conflict

---

### 17. GET /api/crm/conflict-check/:id - Get conflict check result

**Request:**
```bash
curl -X GET "http://localhost:3000/api/crm/conflict-check/[CHECK_ID]" \
  -H "Authorization: Bearer <token>"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "clienteNuevo": { ... },
    "contraparteNuevo": { ... },
    "resultado": "conflicto_potencial",
    "conflictosEncontrados": [ ... ],
    "aprobado": false,
    "createdAt": "2024-01-22T10:00:00.000Z"
  }
}
```

---

### 18. PUT /api/crm/conflict-check/:id/approve - Approve conflict (SOCIO/ADMIN only)

**Request:**
```bash
curl -X PUT "http://localhost:3000/api/crm/conflict-check/[CHECK_ID]/approve" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "comentarios": "Aprobado tras consulta con el comité ético. El cliente anterior ya no tiene relación activa con el despacho y el caso actual es completamente independiente."
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "aprobado": true,
    "aprobadoPor": {
      "id": "...",
      "nombre": "Juan Pérez"
    },
    "aprobadoEn": "2024-01-22T11:00:00.000Z",
    "comentarios": "Aprobado tras consulta..."
  },
  "message": "Conflicto aprobado exitosamente"
}
```

**Test Cases:**
- Try to approve as ABOGADO_JUNIOR → Should return 403
- Try to approve without comentarios → Should return 400
- Approve as SOCIO → Should succeed

---

### 19. GET /api/crm/conflict-check - List all conflict checks

**Request:**
```bash
curl -X GET "http://localhost:3000/api/crm/conflict-check" \
  -H "Authorization: Bearer <token>"
```

**Query Parameters (optional):**
- `resultado` - Filter by resultado
- `aprobado` - Filter by approval status (true/false)
- `limit` - Items per page

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "clienteNuevo": {
        "nombreCompleto": "Pedro González Sánchez",
        "nif": "11223344C"
      },
      "resultado": "sin_conflicto",
      "aprobado": false,
      "createdAt": "2024-01-22T10:00:00.000Z"
    }
  ],
  "pagination": { ... }
}
```

---

## Integration Test Workflow

### End-to-End Scenario: Complete CRM Workflow

**Step 1: Create new cliente**
```bash
# Create persona física
curl -X POST "http://localhost:3000/api/clientes" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "tipo": "persona_fisica",
    "nombre": "Carlos",
    "apellidos": "Fernández Torres",
    "nif": "99887766D",
    "email": "carlos@email.com",
    "telefono": "+34677889900",
    "origen": "web",
    "valorEstimado": 6000
  }'

# Save CLIENTE_ID from response
```

**Step 2: Execute conflict check**
```bash
curl -X POST "http://localhost:3000/api/crm/conflict-check" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "clienteNuevo": {
      "nombre": "Carlos",
      "apellidos": "Fernández Torres",
      "nif": "99887766D",
      "email": "carlos@email.com"
    }
  }'

# Should return sin_conflicto
```

**Step 3: Create oportunidad**
```bash
curl -X POST "http://localhost:3000/api/crm/oportunidades" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "clienteId": "[CLIENTE_ID]",
    "titulo": "Reclamación Accidente Tráfico",
    "tipo": "civil",
    "valorEstimado": 6000,
    "probabilidad": 70,
    "abogadoAsignado": "[USER_ID]",
    "fuente": "web",
    "fechaCierreEstimada": "2024-03-31"
  }'

# Save OPORTUNIDAD_ID
```

**Step 4: Move through pipeline**
```bash
# Move to calificado
curl -X PATCH "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/etapa" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"nuevaEtapa": "calificado"}'

# Move to propuesta
curl -X PATCH "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/etapa" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"nuevaEtapa": "propuesta"}'

# Move to negociacion
curl -X PATCH "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/etapa" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"nuevaEtapa": "negociacion"}'

# Move to ganado
curl -X PATCH "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/etapa" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"nuevaEtapa": "ganado"}'
```

**Step 5: Convert to expediente**
```bash
curl -X POST "http://localhost:3000/api/crm/oportunidades/[OPORTUNIDAD_ID]/convertir" \
  -H "Authorization: Bearer <token>"

# Should create new expediente
# Save EXPEDIENTE_ID
```

**Step 6: Verify expediente created**
```bash
curl -X GET "http://localhost:3000/api/expedientes/[EXPEDIENTE_ID]" \
  -H "Authorization: Bearer <token>"

# Should show expediente with same titulo, tipo, cliente
```

**Step 7: Verify cliente expedientes**
```bash
curl -X GET "http://localhost:3000/api/clientes/[CLIENTE_ID]/expedientes" \
  -H "Authorization: Bearer <token>"

# Should include the newly created expediente
```

---

## Test Checklist

### Clientes Module
- [ ] List all clientes
- [ ] Filter clientes by estado
- [ ] Filter clientes by tipo
- [ ] Search clientes by name/NIF
- [ ] Get cliente by ID
- [ ] Create persona física (valid data)
- [ ] Create persona jurídica (valid data)
- [ ] Create with invalid NIF → 400 error
- [ ] Create without required fields → 400 error
- [ ] Update cliente
- [ ] Delete cliente (soft delete)
- [ ] Get cliente expedientes
- [ ] Get cliente stats

### Oportunidades Module
- [ ] List all oportunidades
- [ ] Filter by etapa
- [ ] Filter by abogado
- [ ] Get oportunidad by ID
- [ ] Create oportunidad (valid data)
- [ ] Create with invalid probabilidad → 400 error
- [ ] Update oportunidad
- [ ] Change etapa (normal transition)
- [ ] Change to "perdido" with razon
- [ ] Change to "perdido" without razon → 400 error
- [ ] Convert ganado to expediente
- [ ] Try convert non-ganado → 400 error
- [ ] Get pipeline stats
- [ ] Verify valorPonderado calculation

### Conflict Check Module
- [ ] Execute check with new cliente → sin_conflicto
- [ ] Execute check with existing NIF → conflicto_confirmado
- [ ] Execute check with similar name → conflicto_potencial
- [ ] Execute check with contraparte
- [ ] Get conflict check result
- [ ] Approve conflict as SOCIO → success
- [ ] Try approve as ABOGADO_JUNIOR → 403 error
- [ ] List all conflict checks

### Integration Tests
- [ ] Complete workflow: cliente → conflict check → oportunidad → pipeline → expediente
- [ ] Verify cliente stats after expediente creation
- [ ] Verify oportunidad cannot be converted twice

---

## Expected Test Duration

- **Clientes Module:** 30-45 minutes
- **Oportunidades Module:** 45-60 minutes
- **Conflict Check Module:** 30-45 minutes
- **Integration Tests:** 30 minutes
- **Total:** 2.5-3 hours

---

## Notes

1. Replace `<token>` with actual JWT token from login
2. Replace `[CLIENTE_ID]`, `[OPORTUNIDAD_ID]`, `[USER_ID]`, `[EXPEDIENTE_ID]`, `[CHECK_ID]` with actual IDs from responses
3. Use MongoDB Compass to verify database changes
4. Check server console for any errors
5. All Spanish NIFs should follow format: DNI (8 digits + letter), NIE (X/Y/Z + 7 digits + letter), CIF (letter + 8 digits)

---

## Success Criteria

All 18 endpoints should:
- ✅ Return correct HTTP status codes
- ✅ Return data in expected format
- ✅ Validate input correctly
- ✅ Enforce RBAC permissions
- ✅ Handle errors gracefully
- ✅ Update database correctly
