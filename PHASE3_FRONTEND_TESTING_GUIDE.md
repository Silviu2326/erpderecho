# Phase 3 - Frontend Testing Guide

**Testing Date:** 2026-02-06
**Total Pages:** 9 user-facing pages
**Testing Method:** Manual UI/UX testing

---

## Prerequisites

1. **Start Backend Server:**
   ```bash
   cd server
   npm run dev
   ```

2. **Start Frontend:**
   ```bash
   cd react-tailwind-app
   npm run dev
   ```

3. **Open Browser:**
   Navigate to `http://localhost:3000`

4. **Login:**
   Use credentials: `admin@lexerp.com` / `admin123`

---

## CLIENTES MODULE (4 pages)

### Page 1: Clientes List (/crm/clientes)

**URL:** `http://localhost:3000/crm/clientes`

**✅ Visual Elements to Verify:**
- [ ] Page title: "Clientes"
- [ ] Breadcrumbs: Inicio > CRM > Clientes
- [ ] Statistics cards showing:
  - Total Clientes
  - Activos
  - Potenciales
  - Inactivos
- [ ] "Nuevo Cliente" button (top right, blue)
- [ ] Filters section with:
  - Search input (placeholder: "Buscar por nombre o NIF")
  - Estado dropdown (Todos/Activo/Potencial/Inactivo)
  - Tipo dropdown (Todos/Persona Física/Persona Jurídica)
  - Origen dropdown (Todos/Referido/Web/Publicidad/Otros)
- [ ] Table with columns:
  - Avatar/Iniciales
  - Nombre/Razón Social
  - NIF
  - Tipo (badge)
  - Estado (colored badge)
  - Origen (colored badge)
  - Acciones (Ver/Editar icons)

**🧪 Functionality Tests:**

1. **Search:**
   - Type "María" in search box
   - Verify: Only matching clientes appear
   - Clear search
   - Verify: All clientes return

2. **Filter by Estado:**
   - Select "Activo"
   - Verify: Only activo clientes shown
   - Verify: Statistics update accordingly

3. **Filter by Tipo:**
   - Select "Persona Física"
   - Verify: Only física clientes shown

4. **Multiple Filters:**
   - Select Estado=Activo + Tipo=Persona Física
   - Verify: Filters combine (AND logic)

5. **Responsive Design:**
   - Resize window to mobile (< 768px)
   - Verify: Table becomes card-based layout
   - Verify: Filters stack vertically

6. **Actions:**
   - Click "Ver" icon on any cliente
   - Verify: Navigate to cliente detail page
   - Back to list
   - Click "Editar" icon
   - Verify: Navigate to edit page

7. **Nuevo Cliente Button:**
   - Click "Nuevo Cliente"
   - Verify: Navigate to /crm/clientes/nuevo

**📊 Expected Data:**
- Should show 10 clientes from mock data
- Mix of persona_fisica and persona_juridica
- Different estados and orígenes

---

### Page 2: Nuevo Cliente (/crm/clientes/nuevo)

**URL:** `http://localhost:3000/crm/clientes/nuevo`

**✅ Visual Elements:**
- [ ] Page title: "Nuevo Cliente"
- [ ] Breadcrumbs: Inicio > CRM > Clientes > Nuevo
- [ ] Form sections:
  - Tipo de Persona (radio buttons)
  - Información Básica
  - Datos de Contacto
  - Dirección
  - Información Comercial
- [ ] Cancel and "Crear Cliente" buttons

**🧪 Functionality Tests:**

1. **Tipo Toggle - Persona Física:**
   - Select "Persona Física" radio
   - Verify: Shows "Nombre" and "Apellidos" fields
   - Verify: "Razón Social" field hidden

2. **Tipo Toggle - Persona Jurídica:**
   - Select "Persona Jurídica" radio
   - Verify: Shows "Razón Social" field
   - Verify: "Nombre" and "Apellidos" hidden

3. **NIF Validation:**
   - Type invalid NIF: "123"
   - Try to submit
   - Verify: Validation error shown
   - Type valid DNI: "12345678A"
   - Verify: Accepted

4. **Email Validation:**
   - Type invalid email: "notanemail"
   - Verify: Error shown
   - Type valid: "test@email.com"
   - Verify: Accepted

5. **Required Fields:**
   - Leave "Nombre" empty (for física)
   - Try to submit
   - Verify: Browser validation triggers
   - Fill required fields
   - Verify: Can submit

6. **Código Postal Validation:**
   - Type 4-digit CP: "0800"
   - Verify: Error or warning
   - Type 5-digit: "08001"
   - Verify: Accepted

7. **Create Persona Física:**
   ```
   Tipo: Persona Física
   Nombre: Test
   Apellidos: Cliente Frontend
   NIF: 55667788X
   Email: testfrontend@email.com
   Teléfono: +34666555444
   Origen: Web
   ```
   - Fill form
   - Click "Crear Cliente"
   - Verify: Success message
   - Verify: Redirect to cliente detail page
   - Verify: Data displayed correctly

8. **Create Persona Jurídica:**
   ```
   Tipo: Persona Jurídica
   Razón Social: Test Company S.L.
   NIF: B98765432
   Email: info@testcompany.com
   Origen: Referido
   ```
   - Fill form
   - Submit
   - Verify: Success

9. **Cancel Button:**
   - Click "Cancelar"
   - Verify: Navigate back to /crm/clientes

**🎨 UI/UX Checks:**
- [ ] Radio buttons highlight when selected
- [ ] Required fields marked with red asterisk
- [ ] Input focus states visible (blue border)
- [ ] Form sections have clear headers
- [ ] Submit button shows loading state during creation

---

### Page 3: Cliente Detail (/crm/clientes/:id)

**URL:** `http://localhost:3000/crm/clientes/[CLIENTE_ID]`

**✅ Visual Elements:**
- [ ] Breadcrumbs: Inicio > CRM > Clientes > [Cliente Name]
- [ ] Header with:
  - Cliente name/razón social
  - Badges: Estado, Tipo, Origen
  - "Editar" button
  - "Nueva Oportunidad" button
- [ ] Sections:
  - Información de Contacto
  - Estadísticas
  - Expedientes Relacionados (table)
  - Oportunidades Relacionadas (list)
  - Notas Internas

**🧪 Functionality Tests:**

1. **Header Display:**
   - Verify: Name shown correctly
   - Verify: NIF displayed with font-mono
   - Verify: Badges colored correctly:
     - Activo = green
     - Potencial = amber
     - Inactivo = gray

2. **Contact Information:**
   - Verify: Email shows with mail icon
   - Verify: Teléfono shows with phone icon
   - Verify: Dirección formatted nicely

3. **Statistics Cards:**
   - Verify: Shows total expedientes
   - Verify: Shows expedientes activos
   - Verify: Shows valor total facturado (formatted as currency)

4. **Expedientes Table:**
   - If cliente has expedientes:
     - Verify: Table shows número, título, tipo, estado
     - Click on expediente
     - Verify: Navigate to expediente detail
   - If no expedientes:
     - Verify: Empty state message shown

5. **Actions:**
   - Click "Editar"
   - Verify: Navigate to edit page
   - Back
   - Click "Nueva Oportunidad"
   - Verify: Navigate to nueva oportunidad page
   - Verify: ClienteId pre-filled in URL params

6. **Responsive Design:**
   - Test on mobile
   - Verify: Sections stack vertically
   - Verify: Table scrolls horizontally if needed

**📊 Data Integrity:**
- [ ] All cliente fields display correctly
- [ ] Currency formatted as EUR (€)
- [ ] Dates formatted in Spanish locale
- [ ] Related data populated from backend

---

### Page 4: Editar Cliente (/crm/clientes/:id/editar)

**URL:** `http://localhost:3000/crm/clientes/[CLIENTE_ID]/editar`

**✅ Visual Elements:**
- [ ] Page title: "Editar Cliente"
- [ ] Form pre-filled with existing data
- [ ] "Cancelar" and "Guardar Cambios" buttons

**🧪 Functionality Tests:**

1. **Pre-filled Data:**
   - Verify: All fields populated with current cliente data
   - Verify: Tipo radio matches cliente tipo
   - Verify: Correct fields shown (nombre/apellidos vs razonSocial)

2. **Tipo Lock:**
   - Try to change tipo radio
   - If cliente has expedientes:
     - Verify: Warning message shown
     - Verify: Cannot change tipo
   - If no expedientes:
     - Verify: Can change tipo

3. **Update Email:**
   - Change email to "newemail@test.com"
   - Click "Guardar Cambios"
   - Verify: Success message
   - Verify: Redirect to detail page
   - Verify: Email updated

4. **Update Estado:**
   - Change estado from "Potencial" to "Activo"
   - Save
   - Verify: Estado badge updates on detail page

5. **Invalid Update:**
   - Clear required field (e.g., NIF)
   - Try to save
   - Verify: Validation error

6. **Cancel Changes:**
   - Make changes
   - Click "Cancelar"
   - Verify: Navigate to detail page
   - Verify: Changes not saved

**🎨 UI/UX Checks:**
- [ ] Disabled fields clearly indicated (if any)
- [ ] Save button shows loading state
- [ ] Form sections organized like create page

---

## OPORTUNIDADES MODULE (3 pages)

### Page 5: Pipeline Kanban (/crm/oportunidades)

**URL:** `http://localhost:3000/crm/oportunidades`

**✅ Visual Elements:**
- [ ] Page title: "Pipeline de Oportunidades"
- [ ] Breadcrumbs: Inicio > CRM > Oportunidades
- [ ] Statistics row:
  - Total Oportunidades
  - Forecast Ponderado (€)
  - Tasa de Conversión (%)
  - Valor Ganado Este Mes
- [ ] Filters:
  - Búsqueda
  - Filtro por Abogado
  - Filtro por Tipo
  - Rango de Fechas
- [ ] Kanban columns (6):
  - Prospecto (slate)
  - Calificado (blue)
  - Propuesta (purple)
  - Negociación (amber)
  - Ganado (emerald)
  - Perdido (red)
- [ ] Each column shows:
  - Title + count
  - Oportunidad cards
- [ ] "Nueva Oportunidad" button

**🧪 Functionality Tests:**

1. **Kanban Layout:**
   - Verify: 6 columns displayed horizontally
   - Verify: Each column has colored header
   - Verify: Count badges show correct numbers

2. **Oportunidad Cards:**
   - Verify each card shows:
     - Título
     - Cliente name with avatar
     - Valor estimado (€)
     - Probabilidad badge (%)
     - Valor ponderado
     - Abogado assigned (small avatar)
     - Tipo badge
     - Actions (Ver detalle, Mover)

3. **Click Card:**
   - Click any oportunidad card
   - Verify: Navigate to detail page

4. **Pipeline Statistics:**
   - Verify: Forecast calculates sum of all valorPonderado
   - Verify: Tasa conversión = (ganado / total) * 100
   - Verify: Formatted as currency and percentage

5. **Filter by Búsqueda:**
   - Type cliente name in search
   - Verify: Only matching oportunidades shown
   - Verify: Counts update

6. **Filter by Tipo:**
   - Select "Laboral"
   - Verify: Only laboral oportunidades shown
   - Verify: Works across all columns

7. **Nueva Oportunidad:**
   - Click "Nueva Oportunidad"
   - Verify: Navigate to /crm/oportunidades/nueva

8. **Responsive - Mobile:**
   - Resize to mobile
   - Verify: Columns scroll horizontally
   - Verify: Cards stack in each column

9. **Empty Columns:**
   - Verify: Columns with 0 items show empty state
   - Verify: Count shows (0)

**🎨 UI/UX Checks:**
- [ ] Column colors match etapa
- [ ] Cards have hover effect
- [ ] Horizontal scroll smooth on mobile
- [ ] Progress bar under each column

---

### Page 6: Nueva Oportunidad (/crm/oportunidades/nueva)

**URL:** `http://localhost:3000/crm/oportunidades/nueva`

**✅ Visual Elements:**
- [ ] Page title: "Nueva Oportunidad"
- [ ] Form sections:
  - Información Básica (Cliente, Título, Tipo, Fuente)
  - Valor y Probabilidad
  - Asignación y Fechas
  - Notas
- [ ] Probability slider (0-100%)
- [ ] Valor Ponderado live calculation

**🧪 Functionality Tests:**

1. **Cliente Selection:**
   - Open "Cliente" dropdown
   - Verify: Shows all clientes from system
   - Select a cliente
   - Verify: Selected correctly

2. **Pre-filled ClienteId:**
   - Navigate with ?clienteId=XXX in URL
   - Verify: Cliente dropdown pre-selected

3. **Probability Slider:**
   - Drag slider to 75%
   - Verify: Number updates to 75%
   - Verify: Valor ponderado calculates correctly
   - Example: ValorEstimado=1000, Probabilidad=75 → Ponderado=750€

4. **Live Calculation:**
   - Set ValorEstimado = 5000
   - Set Probabilidad = 60
   - Verify: Valor Ponderado shows 3,000€ in blue box
   - Change ValorEstimado to 10000
   - Verify: Ponderado updates to 6,000€

5. **Date Picker:**
   - Click "Fecha de Cierre Estimada"
   - Verify: Date picker opens
   - Select future date
   - Verify: Accepted
   - Try to select past date
   - Verify: Warning or blocked

6. **Create Complete Oportunidad:**
   ```
   Cliente: [Select any]
   Título: Test Frontend Oportunidad
   Tipo: Civil
   Valor Estimado: 8000
   Probabilidad: 70
   Abogado: [Select any]
   Fuente: Web
   Fecha Cierre: [Future date]
   Notas: Testing frontend creation
   ```
   - Fill all fields
   - Click "Crear Oportunidad"
   - Verify: Success
   - Verify: Redirect to oportunidad detail
   - Verify: All data displayed correctly
   - Verify: Etapa = "prospecto"

7. **Validation Tests:**
   - Leave Cliente empty → Error
   - Leave Título empty → Error
   - Set Probabilidad = 105 → Error
   - Set ValorEstimado = -100 → Error

8. **Cancel:**
   - Click "Cancelar"
   - Verify: Navigate to /crm/oportunidades

**🎨 UI/UX Checks:**
- [ ] Slider smooth and responsive
- [ ] Valor ponderado box highlighted (blue background)
- [ ] Currency inputs show € symbol
- [ ] Percentage input shows % symbol

---

### Page 7: Oportunidad Detail (/crm/oportunidades/:id)

**URL:** `http://localhost:3000/crm/oportunidades/[OPORTUNIDAD_ID]`

**✅ Visual Elements:**
- [ ] Header with:
  - Título
  - Etapa badge (colored)
  - Tipo badge
  - Probabilidad badge
  - Valor Ponderado highlighted
- [ ] Actions:
  - "Mover a..." dropdown (if not closed)
  - "Convertir a Expediente" (if ganado + not converted)
  - "Ver Expediente" (if converted)
- [ ] Sections:
  - Cliente Card
  - Detalles
  - Timeline de Etapas (visual progress)
  - Notas

**🧪 Functionality Tests:**

1. **Etapa Badge:**
   - Verify: Color matches etapa:
     - Prospecto = slate
     - Calificado = blue
     - Propuesta = purple
     - Negociación = amber
     - Ganado = emerald
     - Perdido = red

2. **Cliente Card:**
   - Verify: Shows cliente info
   - Click "Ver Cliente"
   - Verify: Navigate to cliente detail page

3. **Mover a Siguiente Etapa:**
   - Click "Mover a..." button
   - Verify: Dropdown shows valid next stages
   - Select "Calificado"
   - Verify: Etapa updates
   - Verify: Timeline updates
   - Verify: Badge color changes

4. **Move to Perdido:**
   - Click "Mover a..."
   - Select "Perdido"
   - Verify: Prompt asks for "Razón de pérdida"
   - Enter: "Precio muy alto"
   - Confirm
   - Verify: Etapa = Perdido
   - Verify: "Mover a..." button hidden
   - Verify: Razón displayed in details

5. **Move to Ganado:**
   - Create new oportunidad in Negociación
   - Move to "Ganado"
   - Verify: Etapa = Ganado
   - Verify: "Convertir a Expediente" button appears
   - Verify: "Mover a..." button hidden

6. **Convert to Expediente:**
   - On ganado oportunidad, click "Convertir a Expediente"
   - Verify: Confirmation dialog shown
   - Confirm
   - Verify: Success message with expediente número
   - Verify: Redirect to expediente detail page
   - Back to oportunidad
   - Verify: "Ver Expediente" button shown
   - Verify: "Convertir" button hidden

7. **Timeline Visualization:**
   - Verify: Shows all 6 stages
   - Verify: Current stage highlighted
   - Verify: Past stages grayed out
   - Verify: Future stages dimmed

8. **Valor Ponderado Display:**
   - Verify: Shown prominently in blue box
   - Verify: Calculation correct (valor * probabilidad / 100)
   - Verify: Formatted as EUR currency

**🎨 UI/UX Checks:**
- [ ] Timeline circles numbered 1-6
- [ ] Current stage emphasized
- [ ] Valor ponderado in highlighted box
- [ ] Buttons conditionally rendered based on state

---

## CONFLICT CHECK MODULE (2 pages)

### Page 8: Conflict Check Form (/crm/conflictos/check)

**URL:** `http://localhost:3000/crm/conflictos/check`

**✅ Visual Elements:**
- [ ] Page title: "Verificación de Conflictos"
- [ ] Information banner explaining conflict checks
- [ ] Form sections:
  - Datos del Cliente Nuevo (Tipo radio, conditional fields)
  - Datos de la Contraparte (optional, checkbox toggle)
- [ ] "Ejecutar Verificación" button

**🧪 Functionality Tests:**

1. **Info Banner:**
   - Verify: Blue banner at top
   - Verify: Explains what conflict check is
   - Verify: Info icon shown

2. **Tipo Toggle:**
   - Select "Persona Física"
   - Verify: Shows Nombre + Apellidos
   - Select "Persona Jurídica"
   - Verify: Shows Razón Social only

3. **NIF Auto-Uppercase:**
   - Type "12345678a" in NIF
   - Verify: Converts to "12345678A"

4. **Contraparte Toggle:**
   - Check "Incluir contraparte"
   - Verify: Contraparte section expands
   - Verify: Shows Nombre, Apellidos, NIF fields
   - Uncheck
   - Verify: Section collapses

5. **Execute Check - No Conflict:**
   ```
   Cliente:
   Tipo: Persona Física
   Nombre: Nuevo
   Apellidos: Cliente Sin Conflicto
   NIF: 11112222C
   Email: nuevo@test.com
   ```
   - Fill form
   - Click "Ejecutar Verificación"
   - Verify: Loading spinner shown
   - Verify: Redirect to resultados page
   - Verify: Shows "sin_conflicto"

6. **Execute Check - With Existing NIF:**
   ```
   Use NIF from existing cliente (e.g., 87654321B)
   ```
   - Fill with existing NIF
   - Submit
   - Verify: Results show "conflicto_confirmado"

7. **Execute Check - With Contraparte:**
   - Check "Incluir contraparte"
   - Fill contraparte data
   - Submit
   - Verify: Both checked in results

8. **Validation:**
   - Leave NIF empty → Error
   - Leave Nombre empty (física) → Error
   - Leave Razón Social empty (jurídica) → Error

9. **Cancel:**
   - Click "Cancelar"
   - Verify: Navigate to /crm/clientes

**🎨 UI/UX Checks:**
- [ ] Radio buttons clearly selected
- [ ] Contraparte section smooth expand/collapse
- [ ] Submit button shows loading state
- [ ] NIF input in monospace font

---

### Page 9: Conflict Check Results (/crm/conflictos/resultados)

**URL:** `http://localhost:3000/crm/conflictos/resultados?id=[CHECK_ID]`

**✅ Visual Elements:**
- [ ] Breadcrumbs: Inicio > CRM > Verificación de Conflictos > Resultado
- [ ] Result header (colored box):
  - Green = Sin conflicto (✅)
  - Amber = Conflicto potencial (⚠️)
  - Red = Conflicto confirmado (❌)
- [ ] Cliente verificado section
- [ ] Conflictos encontrados (if any)
- [ ] Actions based on result

**🧪 Functionality Tests:**

1. **Sin Conflicto Result:**
   - Execute check with new NIF
   - Verify: Green box with check icon
   - Verify: Message: "No se encontraron conflictos"
   - Verify: "Crear Cliente" button shown
   - Click "Crear Cliente"
   - Verify: Navigate to nuevo cliente with pre-filled data
   - Verify: NIF, Nombre, Email pre-filled

2. **Conflicto Potencial Result:**
   - Execute check with similar name to existing cliente
   - Verify: Amber box with warning icon
   - Verify: Message: "Conflictos Potenciales Encontrados"
   - Verify: Shows list of conflicts with:
     - Expediente número
     - Tipo de conflicto badge
     - Coincidencia type (nombre_similar)
     - Porcentaje similitud
     - Description
     - "Ver Expediente" link
   - Click "Ver Expediente"
   - Verify: Opens expediente in new context

3. **Conflicto Confirmado Result:**
   - Execute check with existing NIF
   - Verify: Red box with X icon
   - Verify: Message: "No es posible aceptar este cliente"
   - Verify: Shows exact NIF match conflict
   - Verify: No "Crear Cliente" button

4. **Conflict Details:**
   - For each conflict shown:
     - Verify: Expediente número displayed
     - Verify: Título shown
     - Verify: Estado shown
     - Verify: Description clear
     - Verify: Similarity % shown (if nombre_similar)

5. **Cliente Verificado Display:**
   - Verify: Shows submitted cliente data
   - Verify: NIF in monospace
   - If contraparte included:
     - Verify: Contraparte section shown

6. **Approval Workflow (SOCIO/ADMIN only):**
   - Login as SOCIO
   - View conflicto_potencial result
   - Verify: "Solicitar Aprobación" button shown
   - Click button
   - Verify: Approval form appears
   - Enter comentarios: "Approved because..."
   - Click "Aprobar Conflicto"
   - Verify: Success
   - Verify: Approval badge shown
   - Verify: Shows approvedBy and date
   - Verify: "Crear Cliente" button now available

7. **Nueva Verificación:**
   - Click "Nueva Verificación"
   - Verify: Navigate back to check form

**🎨 UI/UX Checks:**
- [ ] Result box color matches severity
- [ ] Icons appropriately sized
- [ ] Conflict list items have hover effect
- [ ] Approval form clear and prominent
- [ ] Comentarios textarea adequate size

---

## CROSS-MODULE INTEGRATION TESTS

### Integration 1: Cliente → Oportunidad Flow

1. Navigate to `/crm/clientes`
2. Click on any cliente
3. On detail page, click "Nueva Oportunidad"
4. Verify: Navigate to nueva oportunidad page
5. Verify: Cliente pre-selected in dropdown
6. Create oportunidad
7. Navigate back to cliente detail
8. Verify: New oportunidad appears in "Oportunidades Relacionadas"

### Integration 2: Oportunidad → Expediente Flow

1. Create new oportunidad
2. Move through pipeline: Prospecto → Calificado → Propuesta → Negociación → Ganado
3. Click "Convertir a Expediente"
4. Verify: Expediente created with same:
   - Título
   - Tipo
   - Cliente
   - Abogado
5. Navigate back to oportunidad
6. Verify: "Ver Expediente" button shown
7. Click "Ver Expediente"
8. Verify: Navigate to correct expediente

### Integration 3: Conflict Check → Cliente Flow

1. Execute conflict check (sin conflicto)
2. On results, click "Crear Cliente"
3. Verify: Navigate to nuevo cliente page
4. Verify: Form pre-filled with:
   - NIF
   - Nombre/Apellidos or Razón Social
   - Email
5. Add remaining required fields
6. Create cliente
7. Verify: Cliente created successfully

### Integration 4: Cliente → Expedientes Link

1. Navigate to cliente detail
2. Verify: "Expedientes Relacionados" table shown
3. Click on any expediente número
4. Verify: Navigate to expediente detail
5. Verify: Cliente shown in expediente matches

---

## RESPONSIVE DESIGN TESTS

### Desktop (>1024px)
- [ ] Kanban columns show 6 side-by-side
- [ ] Tables show all columns
- [ ] Forms show 2-column layout where applicable
- [ ] Statistics cards in row

### Tablet (768px - 1024px)
- [ ] Kanban scrolls horizontally
- [ ] Tables remain but may scroll
- [ ] Forms adjust to single column
- [ ] Statistics cards may wrap

### Mobile (<768px)
- [ ] Kanban scrolls horizontally with swipe
- [ ] Tables convert to cards
- [ ] Forms single column
- [ ] Statistics cards stack vertically
- [ ] Action buttons stack or shrink
- [ ] Filters collapse into accordion

---

## ACCESSIBILITY TESTS

### Keyboard Navigation
- [ ] Tab through all interactive elements
- [ ] Enter/Space activate buttons
- [ ] Arrow keys work in dropdowns
- [ ] Escape closes modals/dropdowns

### Screen Reader
- [ ] Form labels associated correctly
- [ ] Error messages announced
- [ ] Button purposes clear
- [ ] Table headers properly marked

### Visual
- [ ] Color contrast meets WCAG AA
- [ ] Focus indicators visible
- [ ] No information conveyed by color alone
- [ ] Text resizable to 200%

---

## PERFORMANCE TESTS

### Page Load
- [ ] Initial load < 3 seconds
- [ ] No layout shifts (CLS)
- [ ] Images/icons load quickly
- [ ] No console errors

### Interactions
- [ ] Form submissions responsive (<1s feedback)
- [ ] Filter changes instant
- [ ] Page transitions smooth
- [ ] No UI freezing

---

## ERROR HANDLING TESTS

### Network Errors
1. Stop backend server
2. Try to load clientes page
3. Verify: Falls back to localStorage
4. Verify: "Using offline mode" indicator shown
5. Create cliente offline
6. Restart backend
7. Verify: Auto-sync when backend available

### Validation Errors
1. Submit form with invalid data
2. Verify: Error messages shown
3. Verify: Fields highlighted in red
4. Verify: Error message clear and actionable

### 404 Errors
1. Navigate to `/crm/clientes/invalid-id`
2. Verify: Error page shown
3. Verify: "Go back" or "Return to list" button

---

## Test Checklist Summary

### Clientes Module
- [ ] List page with filters
- [ ] Create persona física
- [ ] Create persona jurídica
- [ ] View detail
- [ ] Edit cliente
- [ ] Soft delete

### Oportunidades Module
- [ ] Kanban pipeline view
- [ ] Create oportunidad
- [ ] View detail
- [ ] Move through stages
- [ ] Move to perdido with reason
- [ ] Convert ganado to expediente

### Conflict Check Module
- [ ] Execute check - no conflict
- [ ] Execute check - existing NIF
- [ ] Execute check - similar name
- [ ] Execute with contraparte
- [ ] View results
- [ ] Approve conflict (SOCIO)
- [ ] Create cliente from results

### Integration
- [ ] Cliente → Oportunidad
- [ ] Oportunidad → Expediente
- [ ] Conflict Check → Cliente
- [ ] Cross-navigation works

### UI/UX
- [ ] Responsive on all sizes
- [ ] Accessible (keyboard, screen reader)
- [ ] Loading states shown
- [ ] Error handling graceful

---

## Expected Test Duration

- **Clientes Module:** 1.5 hours
- **Oportunidades Module:** 1.5 hours
- **Conflict Check Module:** 1 hour
- **Integration Tests:** 30 minutes
- **Responsive/A11y Tests:** 30 minutes
- **Total:** ~5 hours

---

## Success Criteria

✅ All pages render without errors
✅ All forms submit successfully
✅ All filters work correctly
✅ All navigation links functional
✅ Responsive design works on mobile
✅ Offline mode falls back gracefully
✅ No console errors during normal operation
✅ Data persists correctly
✅ UI matches design specifications
