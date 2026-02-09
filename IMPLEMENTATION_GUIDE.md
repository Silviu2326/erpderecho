# Phase 3 - CRM Legal Implementation Guide

## 🎯 Current Status: 33% Complete (10/30 tasks)

### ✅ COMPLETED - Backend (100%)
- ✅ Opportunity & ConflictCheck models
- ✅ Conflict check service (Levenshtein algorithm)
- ✅ Clientes & CRM controllers
- ✅ Routes with express-validator
- ✅ Server integration
- ✅ RBAC permissions

### ✅ COMPLETED - Frontend Foundation (40%)
- ✅ Types: cliente, opportunity, conflictCheck
- ✅ Hook: useClientes
- ✅ Mock data: clientes

---

## 📋 REMAINING IMPLEMENTATION TASKS

### **Task 15: Create useOportunidades Hook**
**File:** `hooks/useOportunidades.ts`
**Pattern:** Copy `useClientes.ts` and adapt
**Key functions:**
- `getAllOportunidades(filtros)`
- `getOportunidad(id)`
- `crearOportunidad(data)`
- `actualizarOportunidad(id, data)`
- `cambiarEtapa(id, etapa, razonPerdida?)`
- `convertirAExpediente(id)`
- `getPipelineStats()` - Returns stats by etapa
- `getForecast()` - Sum of valorPonderado

**API endpoints:**
- GET `/api/crm/oportunidades`
- GET `/api/crm/oportunidades/:id`
- POST `/api/crm/oportunidades`
- PUT `/api/crm/oportunidades/:id`
- PATCH `/api/crm/oportunidades/:id/etapa`
- POST `/api/crm/oportunidades/:id/convertir`
- GET `/api/crm/oportunidades/stats`

---

### **Pages to Create (9 total)**

#### **Task 17-20: Clientes Pages**

**17. Listado de Clientes** - `pages/crm/clientes/+Page.tsx`
```tsx
// Pattern: Copy from pages/expedientes/+Page.tsx
// Features:
// - useClientes() hook
// - Table with columns: Nombre/Razón Social, NIF, Tipo, Estado, Origen, Acciones
// - Filters: busqueda, estado, tipo, origen
// - Stats cards: Total, Activos, Potenciales, Inactivos
// - "Nuevo Cliente" button → navigate to /crm/clientes/nuevo
// - Actions: View (👁), Edit (✏️)
```

**18. Nuevo Cliente** - `pages/crm/clientes/nuevo/+Page.tsx`
```tsx
// Form with conditional rendering based on tipo:
// - Radio buttons: Persona Física / Persona Jurídica
// - If física: nombre, apellidos fields
// - If jurídica: razonSocial field
// - Common: NIF, email, telefono, direccion, origen, valorEstimado, notas
// - Validation: Spanish NIF regex, email format, CP 5 digits
// - Submit → crearCliente() → navigate to /crm/clientes/:id
```

**19. Detalle Cliente** - `pages/crm/clientes/@id/+Page.tsx`
```tsx
// Sections:
// 1. Header: Nombre + badges (estado, tipo, origen)
// 2. Contact Info: Email, telefono, direccion
// 3. Stats: getClienteStats() - total expedientes, valor facturado
// 4. Expedientes Table: getClienteExpedientes()
// 5. Oportunidades relacionadas (if useOportunidades available)
// 6. Actions: Edit button, Nueva Oportunidad button
```

**20. Editar Cliente** - `pages/crm/clientes/@id/editar/+Page.tsx`
```tsx
// Similar to nuevo/+Page.tsx but:
// - Pre-populate with getCliente(id)
// - Disable tipo change if cliente has expedientes
// - Additional field: estado (activo/inactivo/potencial)
// - Submit → actualizarCliente() → navigate back to detail
```

#### **Task 21-23: Oportunidades Pages**

**21. Pipeline Kanban** - `pages/crm/oportunidades/+Page.tsx`
```tsx
// Layout:
// - Stats bar: Total, Forecast, Tasa conversión
// - Filters: busqueda, tipo, abogado, fechas
// - KanbanBoard component with 6 columns:
//   [Prospecto] [Calificado] [Propuesta] [Negociación] [Ganado] [Perdido]
// - Each card shows:
//   - Título
//   - Cliente name + avatar
//   - Valor estimado + probabilidad badge
//   - Abogado asignado (small avatar)
//   - Fecha cierre estimada
//   - Buttons: Ver, Mover a...
// - "Nueva Oportunidad" button
```

**22. Nueva Oportunidad** - `pages/crm/oportunidades/nueva/+Page.tsx`
```tsx
// Form:
// - Cliente: <select> or autocomplete (load from useClientes)
// - Título: text input
// - Tipo: select (civil, laboral, familiar, etc.)
// - Valor estimado: number input (€)
// - Probabilidad: slider 0-100% with live display
// - Abogado asignado: select (load users with ABOGADO role)
// - Fuente: text input
// - Fecha cierre estimada: date picker (optional)
// - Notas: textarea
// - Submit → crearOportunidad() → navigate to pipeline
```

**23. Detalle Oportunidad** - `pages/crm/oportunidades/@id/+Page.tsx`
```tsx
// Sections:
// 1. Header: Título, etapa badge, valor ponderado
// 2. Cliente Card: nombre, NIF, email, "Ver cliente" link
// 3. Details: tipo, valor, probabilidad, abogado, fuente, fechas
// 4. Timeline: historial de cambios de etapa
// 5. Actions section:
//    - If etapa !== 'ganado' && !== 'perdido':
//      - "Mover a siguiente etapa" button
//      - "Marcar como Ganado" → shows convertir dialog
//      - "Marcar como Perdido" → shows razón input
//    - If etapa === 'ganado' && expedienteCreado:
//      - Show link to expediente
//    - Edit button
// 6. Notas: editable textarea
```

#### **Task 24-25: Conflict Check Pages**

**24. Formulario Conflict Check** - `pages/crm/conflictos/check/+Page.tsx`
```tsx
// Form layout:
// ┌─────────────────────────────────────┐
// │ Verificación de Conflictos          │
// │                                     │
// │ Datos del Cliente Nuevo:           │
// │ ○ Persona Física ○ Persona Jurídica│
// │ [Nombre] [Apellidos/Razón Social]  │
// │ [NIF] [Email]                       │
// │                                     │
// │ Datos de la Contraparte (opcional): │
// │ [Nombre] [Apellidos]                │
// │ [NIF]                               │
// │                                     │
// │ [Ejecutar Verificación]             │
// └─────────────────────────────────────┘
//
// Submit:
// 1. POST /api/crm/conflict-check
// 2. Show loading spinner
// 3. Redirect to /crm/conflictos/resultados?id={checkId}
```

**25. Resultados Conflict Check** - `pages/crm/conflictos/resultados/+Page.tsx`
```tsx
// Read checkId from URL params
// GET /api/crm/conflict-check/:id
//
// Render based on resultado:
//
// A) sin_conflicto:
//    ✅ No se encontraron conflictos
//    [Crear Cliente] [Volver]
//
// B) conflicto_potencial:
//    ⚠️ Conflictos Potenciales Encontrados
//
//    Lista de conflictosEncontrados:
//    - Expediente número
//    - Tipo (cliente_actual / contraparte_actual)
//    - Coincidencia (nif_exacto / nombre_similar 85%)
//    - [Ver Expediente] link
//
//    If user.rol === SOCIO || ADMIN:
//      [Aprobar] [Rechazar]
//      Textarea for comentarios
//    Else:
//      "⚠️ Se requiere aprobación de SOCIO/ADMIN"
//
// C) conflicto_confirmado:
//    ❌ Conflicto de Interés Confirmado
//    "No es posible aceptar a este cliente debido a conflictos activos"
//    [Ver Detalles] [Volver]
```

#### **Task 26-27: Reusable Components**

**26. KanbanBoard Component** - `components/KanbanBoard.tsx`
```tsx
interface KanbanBoardProps<T> {
  columns: Array<{
    id: string;
    title: string;
    count: number;
    color: string;
  }>;
  items: T[];
  getItemColumn: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  onMoveItem?: (itemId: string, toColumn: string) => void;
}

// Features:
// - Responsive grid (1 col mobile, scroll horizontal tablet+)
// - Column header with title, count, color indicator
// - Cards rendered via renderCard prop
// - Move buttons (not drag-drop yet)
```

**27. ClienteCard Component** - `components/ClienteCard.tsx`
```tsx
interface ClienteCardProps {
  cliente: Cliente;
  variant?: 'compact' | 'full';
  showActions?: boolean;
  onView?: () => void;
  onEdit?: () => void;
}

// Render:
// - Avatar with initials (first letters of nombre/razonSocial)
// - Nombre/Razón Social (bold)
// - NIF badge
// - If variant === 'full': email, telefono
// - Badges: estado (green/yellow/gray), tipo, origen
// - If showActions: View and Edit icon buttons
```

---

## 🧪 TESTING TASKS

### **Task 28: Backend API Testing**
```bash
# Start server
cd react-tailwind-app/server
npm run dev

# Test with Postman/Thunder Client:

# 1. Clientes
POST /api/clientes
{
  "tipo": "persona_fisica",
  "nombre": "Test",
  "apellidos": "Usuario",
  "nif": "12345678Z",
  "email": "test@test.com",
  "origen": "web"
}

GET /api/clientes
GET /api/clientes/:id
PUT /api/clientes/:id
DELETE /api/clientes/:id
GET /api/clientes/:id/expedientes
GET /api/clientes/:id/stats

# 2. Oportunidades
POST /api/crm/oportunidades
{
  "clienteId": "<cliente_id>",
  "titulo": "Caso laboral Test",
  "tipo": "laboral",
  "valorEstimado": 10000,
  "probabilidad": 70,
  "abogadoAsignado": "<user_id>",
  "fuente": "Referido"
}

GET /api/crm/oportunidades
GET /api/crm/oportunidades/:id
PATCH /api/crm/oportunidades/:id/etapa { "etapa": "calificado" }
POST /api/crm/oportunidades/:id/convertir
GET /api/crm/oportunidades/stats

# 3. Conflict Check
POST /api/crm/conflict-check
{
  "clienteNuevo": {
    "nombre": "María",
    "apellidos": "García",
    "nif": "12345678Z",
    "email": "maria@test.com"
  }
}

GET /api/crm/conflict-check
GET /api/crm/conflict-check/:id
PUT /api/crm/conflict-check/:id/approve { "comentarios": "Aprobado" }
```

### **Task 29: Frontend Integration Testing**
```bash
# Start frontend
cd react-tailwind-app
npm run dev

# Navigate and test:
1. /crm/clientes - View list, filters work
2. /crm/clientes/nuevo - Create física & jurídica
3. /crm/clientes/:id - View details, stats load
4. /crm/clientes/:id/editar - Edit and save
5. /crm/oportunidades - Kanban displays, filters work
6. /crm/oportunidades/nueva - Create with cliente selection
7. /crm/oportunidades/:id - View, move etapa
8. /crm/oportunidades/:id - Convert ganado → expediente
9. /crm/conflictos/check - Run check with existing NIF
10. /crm/conflictos/resultados - View results, approve if SOCIO
```

### **Task 30: RBAC Permissions Testing**
Login as different roles and verify:

| Role             | CRM_VIEW | CLIENTE CRUD | OPPORTUNITY_CREATE | CONFLICT_CHECK | APPROVE Conflicts |
|------------------|----------|--------------|-------------------|----------------|-------------------|
| ADMIN            | ✅       | ✅           | ✅                | ✅             | ✅                |
| SOCIO            | ✅       | ✅           | ✅                | ✅             | ✅                |
| ABOGADO_SENIOR   | ✅       | Read only    | ✅                | ✅             | ❌                |
| ABOGADO_JUNIOR   | ✅       | Read only    | ❌                | ❌             | ❌                |
| SECRETARIA       | ✅       | Read/Update  | ❌                | ❌             | ❌                |
| MARKETING        | ✅       | ✅           | ✅                | ✅             | ❌                |

---

## 🚀 QUICK START - Complete Remaining Tasks

### 1. Create useOportunidades Hook
```bash
# Copy useClientes.ts as template
cp hooks/useClientes.ts hooks/useOportunidades.ts
# Adapt for Oportunidad type and /api/crm/oportunidades endpoints
# Add cambiarEtapa, convertirAExpediente, getPipelineStats
```

### 2. Create Pages
```bash
# Create directory structure
mkdir -p pages/crm/clientes/{nuevo,@id}
mkdir -p pages/crm/oportunidades/{nueva,@id}
mkdir -p pages/crm/conflictos/{check,resultados}

# Copy expedientes pages as templates
cp pages/expedientes/+Page.tsx pages/crm/clientes/+Page.tsx
cp pages/expedientes/nuevo/+Page.tsx pages/crm/clientes/nuevo/+Page.tsx
# etc.
```

### 3. Create Components
```bash
mkdir -p components
touch components/KanbanBoard.tsx
touch components/ClienteCard.tsx
```

### 4. Test Everything
```bash
# Backend
cd server && npm run dev

# Frontend (new terminal)
cd react-tailwind-app && npm run dev

# MongoDB (verify data)
mongosh
use lexerp
db.clientes.find()
db.opportunities.find()
db.conflictchecks.find()
```

---

## 📚 Reference Files for Copy-Paste Patterns

| Need to create... | Copy from... |
|-------------------|--------------|
| Client CRUD page | `pages/expedientes/+Page.tsx` |
| Form page | `pages/expedientes/nuevo/+Page.tsx` |
| Detail page | `pages/expedientes/@id/+Page.tsx` |
| Hook with API fallback | `hooks/useExpedientes.ts` |
| Type definitions | `types/expediente.ts` |
| Mock data | `data/expedientes.ts` |

---

## 🎯 Success Criteria

Phase 3 is **100% complete** when:

✅ All 30 tasks are marked completed
✅ Backend API responds to all endpoints without errors
✅ Frontend pages render without console errors
✅ Can create cliente → oportunidad → expediente flow
✅ Conflict check detects NIF matches and similar names
✅ RBAC permissions block unauthorized actions
✅ LocalStorage fallback works when backend offline
✅ All forms validate inputs correctly

---

## 💡 Tips for Efficient Implementation

1. **Use AI to generate boilerplate:** The patterns are established. Copy-paste and adapt.

2. **Test incrementally:** After each hook/page, test in browser immediately.

3. **Follow the types:** TypeScript types are already perfect - use them as your guide.

4. **Reuse components:** Don't reinvent - copy from expedientes module.

5. **Mock data first:** Test UI with localStorage before connecting API.

6. **Permissions last:** Get features working, then add RBAC checks.

---

**Estimated time to completion:** 8-12 hours for an experienced developer
**Current progress:** 33% (Backend complete, types done, 1 hook done)
**Remaining:** Mostly frontend UI work following established patterns

Good luck! 🚀
