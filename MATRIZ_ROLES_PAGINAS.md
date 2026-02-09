# Matriz de Roles y Páginas - ERP Legal LexERP
## Control de Acceso Basado en Roles (RBAC)

**Fecha de creación:** 2026-02-07
**Versión del sistema:** 1.0
**Total de roles:** 10 roles
**Total de páginas:** 35+ páginas implementadas
**Total de permisos:** 56 permisos

---

## Resumen de Roles

### Roles Implementados (6 roles - Backend)
1. **ADMIN** - Administrador del sistema
2. **SOCIO** - Socio/Director de Área
3. **ABOGADO_SENIOR** - Abogado Senior/Of Counsel
4. **ABOGADO_JUNIOR** - Abogado Junior/Asociado
5. **PASANTE** - Practicante/Pasante
6. **SECRETARIA** - Secretaria/Administrativo

### Roles Definidos (Frontend, pendiente backend)
7. **PROCURADOR** - Procurador (acceso procesal limitado)
8. **CLIENTE** - Cliente externo (portal de cliente)
9. **CONTROLLER** - Gestor financiero (sin acceso legal)
10. **MARKETING_BD** - Marketing/Business Development

---

## MATRIZ COMPLETA DE ACCESOS

### Leyenda de Permisos

| Símbolo | Significado |
|---------|-------------|
| ✅ | Acceso completo (CRUD) |
| 👁️ | Solo lectura (Read) |
| ✏️ | Lectura + Edición (Read + Update) |
| ➕ | Crear + Lectura (Create + Read) |
| 🔒 | Solo datos propios |
| ❌ | Sin acceso |
| ⚠️ | Acceso limitado/condicional |

---

## 1. MÓDULO: AUTENTICACIÓN Y DASHBOARD

### 1.1 Páginas de Autenticación

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Login** | `/login` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Logout** | `/logout` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **MFA Setup** | `/login/mfa` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |

### 1.2 Dashboard

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Landing Page** | `/` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Dashboard Principal** | `/dashboard` | ✅ | ✅ | ✅ | ✏️ | 👁️ | 👁️ | ❌ | 🔒 | ✅ | ✏️ |

#### Widgets del Dashboard por Rol

##### **ADMIN**
- ✅ Todos los KPIs del sistema
- ✅ Gráficos de revenue global
- ✅ Usuarios activos
- ✅ Health checks del sistema
- ✅ Logs de auditoría
- ✅ Métricas de rendimiento

##### **SOCIO**
- ✅ Revenue del despacho
- ✅ Expedientes activos (todos)
- ✅ Facturación pendiente
- ✅ Utilization rate del equipo
- ✅ Alertas de plazos críticos (todos)
- ✅ Pipeline de oportunidades

##### **ABOGADO_SENIOR**
- ✅ Mis expedientes activos
- ✅ Expedientes de mi equipo
- ✅ Mis horas facturables
- ✅ Mis alertas de plazos
- ✅ Revenue de mis expedientes
- ⚠️ Pipeline (solo si tiene rol BD)

##### **ABOGADO_JUNIOR**
- 🔒 Solo mis expedientes activos
- 🔒 Mis horas facturables (sin ver tarifas)
- 🔒 Mis alertas de plazos
- 🔒 Tareas asignadas
- ❌ No ve revenue
- ❌ No ve KPIs del despacho

##### **PASANTE**
- 🔒 Expedientes asignados (solo lectura)
- 🔒 Mis horas (sin ver tarifas)
- 🔒 Tareas asignadas
- ❌ No ve métricas financieras

##### **SECRETARIA**
- 👁️ Vista general de expedientes
- 👁️ Calendario de citas
- 👁️ Alertas de plazos
- ✅ Gestión de documentos
- ❌ No ve revenue

##### **PROCURADOR**
- 🔒 Solo expedientes donde es procurador asignado
- ✅ Presentación de escritos
- ✅ Consulta de notificaciones
- ❌ No ve KPIs ni financiero

##### **CLIENTE**
- 🔒 Solo sus propios expedientes
- 👁️ Estado de casos
- 👁️ Documentos compartidos
- ❌ No ve dashboard del despacho

##### **CONTROLLER**
- ✅ KPIs financieros completos
- ✅ Revenue y costes
- ✅ Aging de facturas
- ✅ Análisis de rentabilidad
- ❌ No ve contenido legal de expedientes

##### **MARKETING_BD**
- ✅ Pipeline de oportunidades
- ✅ Métricas de conversión
- ✅ Análisis de clientes
- ✅ Forecast de ingresos
- ⚠️ Vista limitada de expedientes (solo metadata)

---

## 2. MÓDULO: GESTIÓN DE EXPEDIENTES

### 2.1 Listado y Búsqueda

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Lista de Expedientes** | `/expedientes` | ✅ | ✅ | ✏️ | 🔒 | 🔒 | 👁️ | 🔒 | 🔒 | ⚠️ | 👁️ |
| **Búsqueda Global** | `/expedientes?search=` | ✅ | ✅ | ✏️ | 🔒 | 🔒 | 👁️ | 🔒 | ❌ | ❌ | 👁️ |

#### Filtros Disponibles por Rol

**ADMIN / SOCIO:**
- ✅ Todos los estados
- ✅ Todos los abogados
- ✅ Todos los clientes
- ✅ Todas las prácticas
- ✅ Rango de fechas
- ✅ Tipo de expediente

**ABOGADO_SENIOR:**
- ✅ Estados (activo, archivado, cerrado)
- 🔒 Solo mis expedientes + equipo asignado
- ✅ Clientes propios
- ✅ Mi práctica
- ✅ Rango de fechas

**ABOGADO_JUNIOR:**
- ✅ Estados (activo, archivado)
- 🔒 Solo expedientes donde soy responsable
- 🔒 Clientes asignados
- ✅ Rango de fechas

**PASANTE:**
- 👁️ Estados (solo activos)
- 🔒 Solo expedientes asignados (lectura)

**SECRETARIA:**
- 👁️ Todos los expedientes (solo lectura)
- ✅ Filtros por abogado
- ✅ Filtros por estado

**PROCURADOR:**
- 🔒 Solo expedientes donde es procurador asignado
- ✅ Filtros por juzgado
- ✅ Filtros por tipo procesal

**CLIENTE:**
- 🔒 Solo sus expedientes
- ❌ Sin filtros avanzados

**CONTROLLER:**
- ⚠️ Vista metadata (sin contenido legal)
- ✅ Filtros por estado financiero
- ✅ Filtros por rentabilidad

**MARKETING_BD:**
- 👁️ Vista general (metadata)
- ✅ Filtros por origen del caso
- ✅ Filtros por socio responsable

---

### 2.2 CRUD de Expedientes

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Crear Expediente** | `/expedientes/nuevo` | ✅ | ✅ | ✅ | ✅ | ❌ | ➕ | ❌ | ❌ | ❌ | ❌ |
| **Ver Detalle** | `/expedientes/@id` | ✅ | ✅ | ✏️ | 🔒 | 🔒 | 👁️ | 🔒 | 🔒 | ⚠️ | 👁️ |
| **Editar Expediente** | `/expedientes/@id/editar` | ✅ | ✅ | ✏️ | 🔒 | ❌ | ⚠️ | ❌ | ❌ | ❌ | ❌ |
| **Eliminar Expediente** | - | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

#### Campos Visibles en Detalle de Expediente

##### **ADMIN / SOCIO** (Acceso Completo)
- ✅ Datos del cliente
- ✅ Tipo de expediente
- ✅ Estado procesal
- ✅ Abogado responsable
- ✅ Equipo asignado
- ✅ Parte contraria
- ✅ Juzgado/jurisdicción
- ✅ Fecha inicio/fin
- ✅ **Datos financieros** (honorarios pactados, facturación, rentabilidad)
- ✅ Documentos
- ✅ Actuaciones procesales
- ✅ Plazos
- ✅ Time entries
- ✅ Notas internas
- ✅ Historial de cambios

##### **ABOGADO_SENIOR**
- ✅ Todos los datos anteriores (si es su expediente o de su equipo)
- ✅ Datos financieros completos
- ✅ Puede editar todo
- ⚠️ Si no es su expediente: solo lectura (sin editar)

##### **ABOGADO_JUNIOR**
- ✅ Datos del cliente
- ✅ Tipo de expediente
- ✅ Estado procesal
- ✅ Abogado responsable
- ✅ Parte contraria
- ✅ Juzgado/jurisdicción
- ✅ Documentos (lectura/escritura)
- ✅ Actuaciones procesales
- ✅ Plazos
- ✅ Time entries (solo los propios)
- ❌ **Sin ver honorarios pactados**
- ❌ **Sin ver rentabilidad**
- ❌ **Sin ver facturación**
- ⚠️ Edición limitada (solo campos operativos, no financieros)

##### **PASANTE**
- 👁️ Datos del cliente (solo lectura)
- 👁️ Tipo de expediente
- 👁️ Estado procesal
- 👁️ Documentos (solo lectura)
- 👁️ Actuaciones procesales (solo lectura)
- ✏️ Time entries (crear los propios)
- ❌ Sin datos financieros
- ❌ Sin editar nada

##### **SECRETARIA**
- 👁️ Datos del cliente
- 👁️ Tipo de expediente
- 👁️ Estado procesal
- ✅ Documentos (gestión completa)
- ✅ Actuaciones procesales (puede registrar)
- 👁️ Plazos (solo lectura)
- ❌ Sin datos financieros
- ⚠️ Puede editar campos administrativos (fechas, notas)

##### **PROCURADOR**
- 👁️ Datos del expediente (lectura)
- ✅ Actuaciones procesales (gestión completa)
- ✅ Documentos procesales (gestión)
- ✅ Notificaciones
- ✅ Presentación de escritos
- ❌ Sin datos financieros
- ❌ Sin acceso a estrategia legal

##### **CLIENTE**
- 👁️ Estado del expediente
- 👁️ Próximas actuaciones
- 👁️ Documentos compartidos con él
- 👁️ Resumen de situación
- ❌ Sin ver datos internos del despacho
- ❌ Sin ver time entries
- ❌ Sin ver estrategia detallada

##### **CONTROLLER**
- ⚠️ Metadata del expediente (sin contenido legal)
- ✅ Todos los datos financieros
- ✅ Honorarios pactados
- ✅ Facturación
- ✅ Rentabilidad
- ✅ Time entries (valores)
- ❌ Sin ver documentos legales
- ❌ Sin ver actuaciones procesales

##### **MARKETING_BD**
- 👁️ Metadata básica
- 👁️ Origen del caso
- 👁️ Tipo de cliente
- 👁️ Socio responsable
- ❌ Sin contenido legal
- ❌ Sin datos financieros detallados

---

### 2.3 Tabs del Expediente (Master de Expediente)

#### Tabs Implementados Actualmente (2-3 tabs)

| Tab | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|-----|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **📄 Documentos** | ✅ | ✅ | ✅ | ✅ | 👁️ | ✅ | ✅ | 🔒 | ❌ | ❌ |
| **⚖️ Actuaciones** | ✅ | ✅ | ✅ | ✏️ | 👁️ | ✏️ | ✅ | 👁️ | ❌ | ❌ |
| **⏰ Plazos** | ✅ | ✅ | ✅ | ✏️ | 👁️ | 👁️ | ✅ | 👁️ | ❌ | ❌ |

#### Tabs Faltantes del PRD (6 tabs)

| Tab | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|-----|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **💰 Facturación** | ✅ | ✅ | ✅ | ❌ | ❌ | 👁️ | ❌ | 👁️ | ✅ | ❌ |
| **⏱️ Time Tracking** | ✅ | ✅ | ✅ | 🔒 | 🔒 | 👁️ | ❌ | ❌ | ✅ | ❌ |
| **👥 Equipo** | ✅ | ✅ | ✅ | 👁️ | 👁️ | 👁️ | ❌ | ❌ | ❌ | ❌ |
| **📊 Analytics** | ✅ | ✅ | ✏️ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **💬 Comunicaciones** | ✅ | ✅ | ✅ | ✏️ | 👁️ | ✏️ | ⚠️ | 🔒 | ❌ | ❌ |
| **📝 Notas Internas** | ✅ | ✅ | ✅ | ✏️ | 👁️ | 👁️ | ❌ | ❌ | ❌ | ❌ |

---

## 3. MÓDULO: CRM - GESTIÓN DE CLIENTES

### 3.1 Directorio de Clientes

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Lista de Clientes** | `/crm/clientes` | ✅ | ✅ | ✏️ | 🔒 | 👁️ | 👁️ | ❌ | ❌ | 👁️ | ✅ |
| **Crear Cliente** | `/crm/clientes/nuevo` | ✅ | ✅ | ✅ | ✅ | ❌ | ➕ | ❌ | ❌ | ❌ | ✅ |
| **Ver Cliente** | `/crm/clientes/@id` | ✅ | ✅ | ✏️ | 🔒 | 👁️ | 👁️ | ❌ | 🔒 | ✏️ | ✅ |
| **Editar Cliente** | `/crm/clientes/@id/editar` | ✅ | ✅ | ✏️ | 🔒 | ❌ | ⚠️ | ❌ | ❌ | ⚠️ | ✏️ |
| **Eliminar Cliente** | - | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

#### Datos Visibles en Ficha de Cliente

##### **ADMIN / SOCIO**
- ✅ Datos personales completos (NIF, dirección, teléfono, email)
- ✅ Datos empresariales (empresa, cargo, CIF)
- ✅ Estado KYC/AML
- ✅ Scoring de riesgo
- ✅ Historial de expedientes
- ✅ Facturación total
- ✅ Pagos pendientes
- ✅ Oportunidades asociadas
- ✅ Documentos del cliente
- ✅ Notas de CRM
- ✅ Historial de comunicaciones

##### **ABOGADO_SENIOR / ABOGADO_JUNIOR**
- ✅ Datos personales (si es su cliente)
- ✅ Datos empresariales
- ✏️ Estado KYC (puede actualizar)
- 👁️ Historial de expedientes (solo los propios)
- 🔒 Facturación (senior sí, junior no)
- ✅ Oportunidades (si están asignadas)
- ✅ Documentos
- ✅ Notas de CRM

##### **PASANTE**
- 👁️ Datos personales (solo lectura, clientes asignados)
- 👁️ Datos empresariales
- ❌ Sin estado KYC
- 👁️ Historial de expedientes (solo lectura)
- ❌ Sin datos financieros

##### **SECRETARIA**
- ✅ Datos personales (puede editar)
- ✅ Datos empresariales
- 👁️ Historial de expedientes (lectura)
- ❌ Sin datos financieros
- ✅ Gestión de documentos

##### **CONTROLLER**
- ⚠️ Datos limitados (solo lo necesario para facturación)
- ✅ Facturación total
- ✅ Pagos pendientes
- ✅ Historial de pagos
- ❌ Sin acceso a expedientes legales

##### **MARKETING_BD**
- ✅ Datos completos del cliente
- ✅ Oportunidades asociadas
- ✅ Historial de comunicaciones
- ✅ Análisis de valor del cliente
- ✅ Segmentación y scoring
- ⚠️ Datos financieros limitados (CLV, revenue)
- ❌ Sin acceso a expedientes detallados

---

### 3.2 Conflict Check

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Verificador de Conflictos** | `/crm/conflictos/check` | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Resultados de Conflictos** | `/crm/conflictos/resultados` | ✅ | ✅ | ✅ | 👁️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Workflow de Aprobación** | `/crm/conflictos/approval` | ✅ | ✅ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

**Notas:**
- **Abogado Junior:** Puede ejecutar conflict check pero no aprobar conflictos
- **Compliance Officer (rol SOCIO):** Único que puede aprobar waivers de conflicto
- **Sistema automático:** Bloquea creación de expediente si hay conflicto detectado sin aprobación

---

### 3.3 Pipeline de Oportunidades

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Kanban de Oportunidades** | `/crm/oportunidades` | ✅ | ✅ | ✏️ | 🔒 | ❌ | 👁️ | ❌ | ❌ | 👁️ | ✅ |
| **Crear Oportunidad** | `/crm/oportunidades/nueva` | ✅ | ✅ | ✅ | ✅ | ❌ | ➕ | ❌ | ❌ | ❌ | ✅ |
| **Ver Oportunidad** | `/crm/oportunidades/@id` | ✅ | ✅ | ✏️ | 🔒 | ❌ | 👁️ | ❌ | ❌ | 👁️ | ✅ |
| **Convertir a Expediente** | - | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

#### Estados del Kanban

**Columnas visibles:**
1. 🔍 Prospecto
2. 📞 Contacto Inicial
3. 📋 Propuesta Enviada
4. 💬 Negociación
5. ✅ Ganado
6. ❌ Perdido

**Permisos de movimiento:**
- **ADMIN / SOCIO:** Pueden mover entre todos los estados
- **ABOGADO_SENIOR:** Puede mover sus oportunidades entre todos los estados
- **ABOGADO_JUNIOR:** Puede mover solo entre Prospecto → Contacto → Propuesta (no puede cerrar)
- **MARKETING_BD:** Puede mover entre todos los estados y asignar a abogados
- **SECRETARIA:** Solo visualización
- **CONTROLLER:** Solo visualización de métricas (forecast)

---

## 4. MÓDULO: FACTURACIÓN Y FINANZAS

### 4.1 Gestión de Facturas

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Lista de Facturas** | `/facturas` | ✅ | ✅ | ✏️ | 👁️ | ❌ | 👁️ | ❌ | 🔒 | ✅ | 👁️ |
| **Crear Factura** | `/facturas/nueva` | ✅ | ✅ | ✅ | ❌ | ❌ | ➕ | ❌ | ❌ | ✅ | ❌ |
| **Ver Factura** | `/facturas/[id]` | ✅ | ✅ | ✏️ | 👁️ | ❌ | 👁️ | ❌ | 🔒 | ✅ | 👁️ |
| **Editar Factura** | - | ✅ | ✅ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Anular Factura** | - | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Generar PDF** | - | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ | ❌ |
| **Enviar Factura** | - | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ | ❌ |

#### Acciones Específicas

##### **Registrar Pago**
- ✅ ADMIN
- ✅ SOCIO
- ✅ CONTROLLER
- ✅ SECRETARIA (si tiene permiso)
- ❌ Resto

##### **Ver Honorarios Detallados**
- ✅ ADMIN
- ✅ SOCIO
- ✅ ABOGADO_SENIOR
- ❌ ABOGADO_JUNIOR (solo ve sus time entries, no las tarifas)
- ❌ PASANTE
- ✅ CONTROLLER

##### **Enviar a FACe (Administración Pública)**
- ✅ ADMIN
- ✅ SOCIO
- ✅ CONTROLLER
- ✅ SECRETARIA (con permiso específico)

---

### 4.2 Time Tracking

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Lista de Registros** | `/time-tracking` | ✅ | ✅ | ✏️ | 🔒 | 🔒 | 👁️ | ❌ | ❌ | ✅ | ❌ |
| **Nuevo Registro** | `/time-tracking/nuevo` | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Editar Registro** | `/time-tracking/[id]` | ✅ | ✅ | ✏️ | 🔒 | 🔒 | ❌ | ❌ | ❌ | ⚠️ | ❌ |
| **Eliminar Registro** | - | ✅ | ✅ | 🔒 | 🔒 | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

#### Datos Visibles en Time Entry

##### **ADMIN / SOCIO**
- ✅ Descripción de la actividad
- ✅ Tiempo registrado
- ✅ Tarifa horaria
- ✅ Importe facturableexpediente asociado
- ✅ Abogado responsable
- ✅ Fecha/hora
- ✅ Estado (facturable, no facturable, facturado)

##### **ABOGADO_SENIOR**
- ✅ Todos los datos anteriores (para sus registros y de su equipo)
- ✏️ Puede editar y eliminar sus registros
- 👁️ Solo lectura en registros de otros

##### **ABOGADO_JUNIOR / PASANTE**
- ✅ Descripción de la actividad
- ✅ Tiempo registrado
- ❌ **NO VE tarifa horaria**
- ❌ **NO VE importe facturable**
- ✅ Expediente asociado
- ✅ Fecha/hora
- 🔒 Solo puede ver/editar sus propios registros

##### **CONTROLLER**
- ✅ Todos los datos (con tarifas)
- 👁️ Solo lectura
- ✅ Análisis de utilization rate
- ✅ Reportes de productividad

##### **SECRETARIA**
- 👁️ Vista general (sin tarifas)
- ❌ No puede crear/editar

---

## 5. MÓDULO: ADMINISTRACIÓN DEL SISTEMA

### 5.1 Gestión de Usuarios

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Lista de Usuarios** | `/admin/usuarios` | ✅ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Crear Usuario** | `/admin/usuarios/nuevo` | ✅ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Editar Usuario** | `/admin/usuarios/@id` | ✅ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Gestión de Roles** | `/admin/usuarios/@id/roles` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Gestión de Permisos** | `/admin/usuarios/@id/permisos` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

**Notas:**
- **SOCIO:** Puede crear usuarios pero no cambiar roles/permisos (solo ADMIN puede)
- **SOCIO:** Puede crear usuarios solo de su área/equipo

---

### 5.2 Configuración del Sistema

| Página | Ruta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Configuración General** | `/admin/configuracion` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Logs del Sistema** | `/admin/logs` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Audit Trail** | `/admin/audit` | ✅ | 👁️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Backups** | `/admin/backups` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Integraciones** | `/admin/integraciones` | ✅ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

**Notas:**
- **SOCIO:** Puede ver audit trail (para compliance) pero no modificar configuración
- **SOCIO:** Puede configurar integraciones de su área (ej: DocuSign)

---

## 6. MÓDULOS FALTANTES (0% IMPLEMENTADOS)

### 6.1 Módulo de Calendario

| Página | Ruta Propuesta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|----------------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Calendario Personal** | `/calendario` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | 🔒 | ❌ | ✅ |
| **Vista por Abogado** | `/calendario/abogado/@id` | ✅ | ✅ | 🔒 | ❌ | ❌ | 👁️ | ❌ | ❌ | ❌ | 👁️ |
| **Vista por Juzgado** | `/calendario/juzgado` | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Vista por Expediente** | `/calendario/expediente/@id` | ✅ | ✅ | ✅ | 🔒 | 🔒 | 👁️ | 🔒 | 🔒 | ❌ | ❌ |

---

### 6.2 Módulo de RRHH

| Página | Ruta Propuesta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|----------------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Empleados** | `/rrhh/empleados` | ✅ | ✅ | ❌ | ❌ | ❌ | 👁️ | ❌ | ❌ | ✅ | ❌ |
| **Mi Perfil** | `/rrhh/mi-perfil` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| **Evaluaciones** | `/rrhh/evaluaciones` | ✅ | ✅ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Vacaciones** | `/rrhh/vacaciones` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| **Nóminas** | `/rrhh/nominas` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |

**Notas:**
- **Evaluaciones:** ABOGADO_SENIOR puede evaluar a su equipo
- **Vacaciones:** Cada rol puede solicitar sus vacaciones, SOCIO/ADMIN aprueban
- **Nóminas:** Solo ADMIN y CONTROLLER

---

### 6.3 Módulo de Conocimiento Legal

| Página | Ruta Propuesta | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|----------------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Biblioteca Legal** | `/conocimiento/biblioteca` | ✅ | ✅ | ✅ | ✅ | ✅ | 👁️ | ✅ | ❌ | ❌ | 👁️ |
| **Precedentes** | `/conocimiento/precedentes` | ✅ | ✅ | ✅ | ✅ | 👁️ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **Plantillas** | `/conocimiento/plantillas` | ✅ | ✅ | ✅ | ✅ | 👁️ | ✅ | ⚠️ | ❌ | ❌ | ❌ |
| **Jurisprudencia** | `/conocimiento/jurisprudencia` | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |

**Notas:**
- **Plantillas:** PROCURADOR puede usar plantillas procesales pero no editarlas
- **Todos los abogados y pasantes** tienen acceso completo a la biblioteca para formación

---

## 7. RESUMEN DE ACCESOS POR ROL

### 7.1 ADMIN (Administrador del Sistema)

**Acceso:** ✅ TOTAL (100%)

#### Páginas Accesibles: TODAS
- ✅ Dashboard completo
- ✅ Expedientes (todos, CRUD completo)
- ✅ Clientes (todos, CRUD completo)
- ✅ CRM completo
- ✅ Facturación completa
- ✅ Time Tracking (todos)
- ✅ Administración del sistema
- ✅ Usuarios y permisos
- ✅ Configuración
- ✅ Logs y auditoría

#### Permisos Clave:
```typescript
ALL_PERMISSIONS = [
  "EXPEDIENTE_*",
  "CLIENTE_*",
  "FACTURA_*",
  "TIME_ENTRY_*",
  "USER_*",
  "SISTEMA_*",
  "DASHBOARD_ADMIN"
]
```

#### Restricciones: NINGUNA

---

### 7.2 SOCIO (Socio/Director de Área)

**Acceso:** ✅ CASI TOTAL (95%)

#### Páginas Accesibles: MAYORÍA
- ✅ Dashboard completo (todos los KPIs)
- ✅ Expedientes (todos, CRUD completo)
- ✅ Clientes (todos, CRUD completo)
- ✅ CRM completo (conflict check, oportunidades)
- ✅ Facturación completa
- ✅ Time Tracking (todos)
- ⚠️ Usuarios (crear, no cambiar roles)
- 👁️ Audit trail (solo lectura)
- ❌ Configuración del sistema

#### Permisos Clave:
```typescript
SOCIO_PERMISSIONS = [
  "EXPEDIENTE_*",
  "CLIENTE_*",
  "FACTURA_*",
  "TIME_ENTRY_READ_ALL",
  "OPPORTUNITY_*",
  "CONFLICT_CHECK",
  "CONFLICT_APPROVE",
  "DASHBOARD_VIEW",
  "ANALYTICS_VIEW",
  "USER_CREATE" // pero no USER_UPDATE_ROLE
]
```

#### Restricciones:
- ❌ No puede cambiar roles/permisos de usuarios
- ❌ No puede acceder a configuración técnica del sistema
- ✅ Puede ver todo lo relacionado con el negocio legal

---

### 7.3 ABOGADO_SENIOR (Abogado Senior/Of Counsel)

**Acceso:** ✏️ AMPLIO CON FILTRO (80%)

#### Páginas Accesibles:
- ✅ Dashboard (KPIs propios + equipo)
- ✏️ Expedientes (propios + equipo, CRUD)
- ✏️ Clientes (propios + equipo, CRUD)
- ✅ CRM (conflict check, oportunidades propias)
- ✅ Facturación (crear, ver honorarios)
- ✅ Time Tracking (propio + equipo)
- ❌ Administración

#### Permisos Clave:
```typescript
ABOGADO_SENIOR_PERMISSIONS = [
  "EXPEDIENTE_CREATE",
  "EXPEDIENTE_READ_ALL", // Pero filtrado por asignación
  "EXPEDIENTE_UPDATE_OWN",
  "EXPEDIENTE_DELETE_OWN",
  "CLIENTE_CREATE",
  "CLIENTE_READ_ALL",
  "CLIENTE_UPDATE_OWN",
  "FACTURA_CREATE",
  "FACTURA_READ",
  "TIME_ENTRY_*",
  "OPPORTUNITY_CREATE",
  "CONFLICT_CHECK",
  "DASHBOARD_VIEW",
  "ANALYTICS_VIEW_OWN"
]
```

#### Restricciones:
- 🔒 Solo expedientes/clientes propios o de su equipo
- ❌ No puede eliminar expedientes de otros
- ❌ No puede ver analytics globales del despacho
- ❌ No puede aprobar conflictos (solo detectar)

---

### 7.4 ABOGADO_JUNIOR (Abogado Junior/Asociado)

**Acceso:** 🔒 LIMITADO A LO PROPIO (50%)

#### Páginas Accesibles:
- 🔒 Dashboard (solo KPIs propios)
- 🔒 Expedientes (solo asignados, lectura/edición limitada)
- 🔒 Clientes (solo asignados, lectura/edición limitada)
- ✅ CRM (conflict check, oportunidades propias)
- ⚠️ Facturación (ver facturas, **SIN VER honorarios pactados**)
- 🔒 Time Tracking (solo propios, **SIN VER tarifas**)
- ❌ Administración

#### Permisos Clave:
```typescript
ABOGADO_JUNIOR_PERMISSIONS = [
  "EXPEDIENTE_CREATE",
  "EXPEDIENTE_READ_OWN",
  "EXPEDIENTE_UPDATE_OWN",
  "CLIENTE_CREATE",
  "CLIENTE_READ_OWN",
  "CLIENTE_UPDATE_OWN",
  "FACTURA_READ", // Pero SIN ver honorarios
  "TIME_ENTRY_CREATE",
  "TIME_ENTRY_READ_OWN",
  "TIME_ENTRY_UPDATE_OWN",
  "OPPORTUNITY_CREATE",
  "CONFLICT_CHECK",
  "DASHBOARD_VIEW_OWN"
]
```

#### Restricciones:
- 🔒 **CRÍTICO:** NO VE honorarios pactados ni tarifas horarias
- 🔒 Solo expedientes donde es responsable directo
- ❌ No puede eliminar expedientes ni clientes
- ❌ No puede cerrar oportunidades (solo moverlas hasta "Propuesta")
- ❌ No ve revenue ni rentabilidad

---

### 7.5 PASANTE (Practicante/Pasante)

**Acceso:** 👁️ SOLO LECTURA LIMITADA (30%)

#### Páginas Accesibles:
- 👁️ Dashboard (muy limitado)
- 👁️ Expedientes (solo asignados, SOLO LECTURA)
- 👁️ Clientes (solo asignados, SOLO LECTURA)
- ❌ CRM (sin acceso)
- ❌ Facturación (sin acceso)
- ✏️ Time Tracking (puede crear sus registros, **SIN VER tarifas**)
- ❌ Administración

#### Permisos Clave:
```typescript
PASANTE_PERMISSIONS = [
  "EXPEDIENTE_READ_OWN",
  "CLIENTE_READ_OWN",
  "TIME_ENTRY_CREATE",
  "TIME_ENTRY_READ_OWN",
  "TIME_ENTRY_UPDATE_OWN",
  "DASHBOARD_VIEW_OWN"
]
```

#### Restricciones:
- 👁️ TODO es solo lectura excepto time tracking
- ❌ No puede crear/editar expedientes ni clientes
- ❌ Sin acceso a CRM ni facturación
- ❌ Sin datos financieros

---

### 7.6 SECRETARIA (Secretaria/Administrativo)

**Acceso:** ⚠️ OPERATIVO SIN FINANCIERO (60%)

#### Páginas Accesibles:
- 👁️ Dashboard (vista general)
- 👁️ Expedientes (todos, LECTURA + gestión documental)
- 👁️ Clientes (todos, puede editar datos de contacto)
- ➕ CRM (puede crear clientes/oportunidades)
- ⚠️ Facturación (puede crear, registrar pagos, SIN VER honorarios detallados)
- 👁️ Time Tracking (solo lectura)
- ❌ Administración

#### Permisos Clave:
```typescript
SECRETARIA_PERMISSIONS = [
  "EXPEDIENTE_READ_ALL",
  "EXPEDIENTE_UPDATE_ADMIN_FIELDS", // Solo campos administrativos
  "CLIENTE_CREATE",
  "CLIENTE_READ_ALL",
  "CLIENTE_UPDATE_CONTACT", // Solo datos de contacto
  "DOCUMENTO_*", // Gestión completa de documentos
  "FACTURA_CREATE",
  "FACTURA_READ",
  "FACTURA_REGISTER_PAYMENT",
  "OPPORTUNITY_CREATE",
  "DASHBOARD_VIEW",
  "ACTUACION_CREATE" // Puede registrar actuaciones procesales
]
```

#### Restricciones:
- ❌ No puede eliminar expedientes ni clientes
- ❌ No ve honorarios pactados ni rentabilidad
- ✅ Gestión total de documentos (crítico para su rol)
- ✅ Puede registrar actuaciones y plazos
- ✅ Puede crear facturas pero no modificar honorarios

---

### 7.7 PROCURADOR (Acceso Procesal Limitado)

**Acceso:** 🔒 SOLO EXPEDIENTES ASIGNADOS (40%)

#### Páginas Accesibles:
- 🔒 Expedientes (solo donde es procurador, gestión procesal)
- ❌ Dashboard (sin acceso)
- ❌ Clientes (sin acceso)
- ❌ CRM (sin acceso)
- ❌ Facturación (sin acceso)
- ❌ Time Tracking (sin acceso)

#### Permisos Clave:
```typescript
PROCURADOR_PERMISSIONS = [
  "EXPEDIENTE_READ_ASSIGNED",
  "DOCUMENTO_CREATE", // Solo documentos procesales
  "DOCUMENTO_READ",
  "ACTUACION_CREATE",
  "ACTUACION_UPDATE",
  "NOTIFICACION_READ",
  "ESCRITO_SUBMIT" // Presentación electrónica
]
```

#### Restricciones:
- 🔒 **CRÍTICO:** Solo ve expedientes donde está asignado como procurador
- ❌ Sin acceso a estrategia legal ni documentos internos
- ❌ Sin datos financieros
- ✅ Gestión completa de actuaciones procesales y notificaciones
- ✅ Integración con LEXNET para presentación de escritos

---

### 7.8 CLIENTE (Portal de Cliente Externo)

**Acceso:** 🔒 SOLO SUS CASOS (20%)

#### Páginas Accesibles:
- 🔒 Portal de Cliente (interfaz dedicada)
- 🔒 Mis Expedientes (solo lectura)
- 👁️ Estado de casos
- 👁️ Documentos compartidos
- 👁️ Facturas emitidas
- ❌ Resto del sistema (sin acceso)

#### Permisos Clave:
```typescript
CLIENTE_PERMISSIONS = [
  "EXPEDIENTE_READ_OWN",
  "DOCUMENTO_READ_SHARED", // Solo docs compartidos explícitamente
  "FACTURA_READ_OWN",
  "NOTIFICACION_READ_OWN",
  "CHAT_SEND_TO_LAWYER" // Comunicación con abogado
]
```

#### Restricciones:
- 🔒 **TOTAL AISLAMIENTO:** Solo ve sus propios casos
- ❌ No ve datos internos del despacho
- ❌ No ve time entries ni cálculos de honorarios
- ❌ No puede editar nada
- ✅ Puede descargar documentos compartidos
- ✅ Puede comunicarse con su abogado vía chat/email

---

### 7.9 CONTROLLER (Gestor Financiero sin Acceso Legal)

**Acceso:** ✅ FINANCIERO COMPLETO, ❌ SIN LEGAL (70%)

#### Páginas Accesibles:
- ✅ Dashboard financiero completo
- ⚠️ Expedientes (solo metadata, sin contenido legal)
- ⚠️ Clientes (solo datos para facturación)
- ❌ CRM (sin acceso)
- ✅ Facturación (acceso total)
- ✅ Time Tracking (valores, sin detalles legales)
- ✅ Analytics financieros
- ❌ Administración

#### Permisos Clave:
```typescript
CONTROLLER_PERMISSIONS = [
  "EXPEDIENTE_READ_METADATA", // Sin contenido legal
  "CLIENTE_READ_BILLING", // Solo datos facturación
  "FACTURA_*", // Acceso completo a facturación
  "TIME_ENTRY_READ_ALL",
  "PAYMENT_*", // Gestión de cobros
  "ANALYTICS_FINANCIAL",
  "DASHBOARD_FINANCIAL",
  "REPORT_GENERATE"
]
```

#### Restricciones:
- ❌ **CRITICAL:** No puede ver contenido legal de expedientes (documentos, actuaciones)
- ❌ Sin acceso a estrategia legal ni CRM
- ✅ Acceso total a datos financieros (revenue, costes, rentabilidad)
- ✅ Puede crear y gestionar facturas
- ✅ Gestión de cobros y cartera
- ✅ Analytics financieros completos

---

### 7.10 MARKETING_BD (Marketing y Business Development)

**Acceso:** ✅ CRM COMPLETO, ⚠️ LEGAL LIMITADO (60%)

#### Páginas Accesibles:
- ✏️ Dashboard de marketing/ventas
- 👁️ Expedientes (solo metadata para análisis)
- ✅ Clientes (acceso completo)
- ✅ CRM completo (oportunidades, pipeline)
- ⚠️ Facturación (solo métricas, no gestión)
- ❌ Time Tracking (sin acceso)
- ❌ Administración

#### Permisos Clave:
```typescript
MARKETING_BD_PERMISSIONS = [
  "EXPEDIENTE_READ_METADATA",
  "CLIENTE_*", // Acceso completo a CRM
  "OPPORTUNITY_*",
  "LEAD_*",
  "CAMPAIGN_*",
  "ANALYTICS_MARKETING",
  "ANALYTICS_SALES",
  "DASHBOARD_MARKETING",
  "REPORT_MARKETING"
]
```

#### Restricciones:
- ❌ Sin acceso a contenido legal de expedientes
- ❌ Sin gestión de facturación
- ✅ Gestión completa de CRM (clientes, leads, oportunidades)
- ✅ Analytics de conversión y pipeline
- ✅ Puede asignar oportunidades a abogados
- ✅ Acceso a métricas de revenue (forecast) pero no gestión

---

## 8. MATRIZ RESUMIDA DE MÓDULOS

### Acceso por Módulo y Rol

| Módulo | ADMIN | SOCIO | ABG_SR | ABG_JR | PASANTE | SECRET | PROCUR | CLIENTE | CONTROL | MKT |
|--------|-------|-------|--------|--------|---------|--------|--------|---------|---------|-----|
| **Dashboard** | ✅ 100% | ✅ 95% | ✅ 80% | 🔒 50% | 👁️ 30% | 👁️ 40% | ❌ 0% | 🔒 20% | ✅ 90% | ✏️ 70% |
| **Expedientes** | ✅ 100% | ✅ 100% | ✏️ 80% | 🔒 50% | 👁️ 30% | 👁️ 60% | 🔒 40% | 🔒 20% | ⚠️ 30% | 👁️ 30% |
| **CRM** | ✅ 100% | ✅ 100% | ✏️ 80% | 🔒 50% | ❌ 0% | ➕ 40% | ❌ 0% | ❌ 0% | 👁️ 20% | ✅ 100% |
| **Facturación** | ✅ 100% | ✅ 100% | ✅ 90% | 👁️ 30% | ❌ 0% | ⚠️ 60% | ❌ 0% | 🔒 20% | ✅ 100% | 👁️ 30% |
| **Time Tracking** | ✅ 100% | ✅ 100% | ✏️ 80% | 🔒 50% | 🔒 40% | 👁️ 30% | ❌ 0% | ❌ 0% | ✅ 90% | ❌ 0% |
| **Calendario** | ✅ 100% | ✅ 100% | ✅ 100% | ✅ 100% | ✅ 80% | ✅ 80% | ✅ 90% | 🔒 30% | ❌ 0% | ✅ 70% |
| **RRHH** | ✅ 100% | ✅ 90% | ⚠️ 40% | ⚠️ 30% | ⚠️ 30% | 👁️ 40% | ❌ 0% | ❌ 0% | ✅ 80% | ⚠️ 30% |
| **Conocimiento** | ✅ 100% | ✅ 100% | ✅ 100% | ✅ 100% | ✅ 80% | 👁️ 40% | ⚠️ 60% | ❌ 0% | ❌ 0% | 👁️ 30% |
| **Admin** | ✅ 100% | ⚠️ 30% | ❌ 0% | ❌ 0% | ❌ 0% | ❌ 0% | ❌ 0% | ❌ 0% | ❌ 0% | ❌ 0% |

---

## 9. CASOS DE USO PRÁCTICOS

### Caso 1: Nuevo Expediente de Divorcio

**Flujo:**
1. **SECRETARIA** recibe consulta telefónica → crea Cliente en CRM
2. **MARKETING_BD** crea Oportunidad "Divorcio" → asigna a ABOGADO_SENIOR
3. **ABOGADO_SENIOR** convierte Oportunidad a Expediente
4. **Sistema** ejecuta Conflict Check automático → ✅ Sin conflictos
5. **ABOGADO_SENIOR** asigna ABOGADO_JUNIOR como colaborador
6. **ABOGADO_JUNIOR** sube documentos, registra time entries (**sin ver tarifas**)
7. **SOCIO** revisa estrategia y aprueba propuesta de honorarios
8. **CONTROLLER** genera factura → envía a cliente
9. **CLIENTE** accede a portal → descarga factura y documentos compartidos
10. **SECRETARIA** registra presentación de demanda
11. **PROCURADOR** (si contratado) gestiona actuaciones procesales vía LEXNET

**Roles involucrados:** 8 roles, cada uno con acceso específico según su función.

---

### Caso 2: Revisión de Rentabilidad por SOCIO

**Flujo:**
1. **SOCIO** accede a Dashboard
2. Ve KPIs globales: revenue, utilization rate, aging de facturas
3. Filtra por "Expedientes de Derecho Laboral"
4. Analiza time entries de ABOGADO_JUNIOR vs ABOGADO_SENIOR
5. Descubre que expediente X tiene 80h de junior (€50/h) vs 20h de senior (€150/h)
6. Rentabilidad baja: costes altos, honorarios estándar
7. Decisión: renegociar honorarios o asignar más senior

**Datos visibles:**
- ✅ **SOCIO:** Todas las tarifas, costes, revenue
- ❌ **ABOGADO_JUNIOR:** No vería las tarifas ni rentabilidad
- ✅ **CONTROLLER:** Vería lo mismo que SOCIO (datos financieros)

---

### Caso 3: Cliente Externo Consulta Estado de Caso

**Flujo:**
1. **CLIENTE** login en portal de cliente (interfaz simplificada)
2. Ve listado de sus 2 expedientes activos
3. Selecciona "Divorcio - García vs López"
4. Ve:
   - Estado actual: "En fase de proposición de convenio"
   - Próxima actuación: "Audiencia de ratificación - 15/03/2026"
   - Documentos compartidos: "Propuesta de Convenio Regulador v2.pdf"
   - Facturas: 1 pagada, 1 pendiente (€1,200)
5. Descarga propuesta de convenio
6. Envía mensaje a su abogado vía chat integrado

**Datos NO visibles:**
- ❌ Time entries de abogados
- ❌ Documentos internos (notas, estrategia)
- ❌ Otros expedientes del despacho
- ❌ Datos de otros clientes

---

## 10. RECOMENDACIONES DE IMPLEMENTACIÓN

### Prioridad 1: Alinear Backend-Frontend (1 semana)
**Problema actual:** Inconsistencia entre roles/permisos backend y frontend
**Acción:**
- Unificar 10 roles en ambos lados
- Mapear permisos `EXPEDIENTE_CREATE` ↔ `expediente:create`
- Crear middleware de sincronización

---

### Prioridad 2: Implementar Filtros Contextuales (2 semanas)
**Problema actual:** ABOGADO_JUNIOR puede ver todos los expedientes en teoría
**Acción:**
- Middleware de filtrado automático por `abogado_asignado`
- Restricción de visibilidad de campos financieros según rol
- Ocultar tarifas horarias para juniors/pasantes

---

### Prioridad 3: Portal de Cliente (3 semanas)
**Problema actual:** No existe interfaz para rol CLIENTE
**Acción:**
- Crear interfaz simplificada `/portal-cliente`
- Dashboard con estado de casos
- Descarga de documentos compartidos
- Chat con abogado

---

### Prioridad 4: Granularidad de Permisos (2 semanas)
**Problema actual:** Permisos muy genéricos (solo CRUD)
**Acción:**
- Implementar `EXPEDIENTE_READ_OWN` vs `EXPEDIENTE_READ_ALL`
- `FACTURA_READ_FEES` vs `FACTURA_READ_NO_FEES`
- `TIME_ENTRY_READ_RATES` vs `TIME_ENTRY_READ_NO_RATES`
- Permisos específicos por campo sensible

---

## 11. CONCLUSIÓN

### Estado Actual del RBAC
- ✅ **Arquitectura sólida:** Sistema RBAC implementado con JWT y middleware
- ⚠️ **Inconsistencias:** Formato backend vs frontend desalineado
- ⚠️ **Granularidad insuficiente:** Permisos muy básicos (solo CRUD)
- ❌ **Roles faltantes:** 4 roles definidos en frontend sin backend
- ❌ **Filtros contextuales:** No implementados (todos ven todo con permiso READ)

### Trabajo Pendiente
1. **Corto plazo (2-3 semanas):**
   - Alinear backend-frontend
   - Implementar filtros contextuales
   - Añadir permisos granulares

2. **Medio plazo (1-2 meses):**
   - Portal de cliente
   - Interfaz de PROCURADOR
   - Dashboard específico de CONTROLLER

3. **Largo plazo (3+ meses):**
   - Permisos por campo
   - Conflict walls automáticos
   - Audit trail de accesos

### Riesgo de Seguridad
**NIVEL: MEDIO**
- Sistema RBAC funcional pero con brechas
- Sin conflict walls implementados → riesgo de violación de secreto profesional
- Datos financieros potencialmente visibles a juniors sin restricción correcta

**Recomendación:** Priorizar alineación RBAC y filtros contextuales antes de producción.

---

**Documento creado:** 2026-02-07
**Versión:** 1.0
**Próxima revisión:** Después de implementar Fase 0 (Correcciones RBAC)
