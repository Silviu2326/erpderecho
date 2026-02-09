# Plan de Completación - ERP Legal LexERP
## Roadmap para Alcanzar el 100% del PRD

**Fecha de creación:** 2026-02-07
**Estado actual:** 65% completado
**Objetivo:** 100% del PRD implementado
**Tiempo estimado total:** 33-38 semanas (6-9 meses con 1 dev, 3-4 meses con 2 devs)

---

## Resumen Ejecutivo de Brechas

| Categoría | Estado Actual | Objetivo | Gap |
|-----------|--------------|----------|-----|
| Arquitectura Técnica | 95% | 100% | 5% |
| Módulos Core | 70% | 100% | 30% |
| Sistema de Roles | 60% | 100% | 40% |
| Cumplimiento Normativo | 40% | 100% | 60% |
| Casos de Uso | 60% | 100% | 40% |

---

## FASE 0: CORRECCIONES CRÍTICAS (2-3 semanas)
### BLOQUEADOR: Debe completarse antes de continuar

### Task 0.1: Alineación RBAC Backend-Frontend (1 semana)
**Prioridad:** 🔴 CRÍTICA
**Responsable:** Backend + Frontend Developer
**Blocker:** Inconsistencia en formato de roles y permisos

#### Subtareas:
- [ ] **0.1.1** Unificar enums de roles (backend/frontend)
  - Decidir formato: `ADMIN` (backend) vs `admin` (frontend)
  - Crear transformadores si es necesario
  - **Archivo:** `server/src/models/User.ts` + `react-tailwind-app/types/auth.ts`
  - **Tiempo:** 1 día

- [ ] **0.1.2** Unificar formato de permisos
  - Backend: `EXPEDIENTE_CREATE`
  - Frontend: `expediente:create`
  - Crear mapeo bidireccional
  - **Archivo:** `server/src/models/Permission.ts` + `react-tailwind-app/types/auth.ts`
  - **Tiempo:** 2 días

- [ ] **0.1.3** Implementar 4 roles faltantes en backend
  - `PROCURADOR`
  - `CLIENTE` (acceso portal externo)
  - `CONTROLLER` (solo financiero)
  - `MARKETING_BD`
  - **Archivo:** `server/src/models/User.ts`
  - **Tiempo:** 1 día

- [ ] **0.1.4** Testing de RBAC end-to-end
  - Pruebas de login con cada rol
  - Verificación de permisos en cada endpoint
  - **Tiempo:** 1 día

**Entregables:**
- ✅ 10 roles implementados y sincronizados
- ✅ Permisos con formato unificado
- ✅ Tests E2E de RBAC pasando

---

### Task 0.2: Implementación de APIs REST Faltantes (2 semanas)
**Prioridad:** 🔴 CRÍTICA
**Responsable:** Backend Developer
**Blocker:** Frontend usa datos mock, backend incompleto

#### Subtareas:

##### **0.2.1 Auth Endpoints** (1 día)
- [ ] `POST /api/auth/login` - Login con JWT
- [ ] `POST /api/auth/logout` - Logout e invalidación de token
- [ ] `POST /api/auth/refresh` - Refresh token
- [ ] `POST /api/auth/forgot-password` - Solicitud de reset
- [ ] `POST /api/auth/reset-password` - Reset de contraseña
- [ ] `GET /api/auth/me` - Obtener usuario actual
- **Archivo:** `server/src/routes/auth.routes.ts`

##### **0.2.2 Expedientes CRUD** (2 días)
- [ ] `POST /api/expedientes` - Crear expediente
- [ ] `GET /api/expedientes` - Listar con paginación y filtros
- [ ] `GET /api/expedientes/:id` - Obtener detalle
- [ ] `PUT /api/expedientes/:id` - Actualizar
- [ ] `DELETE /api/expedientes/:id` - Soft delete
- [ ] `GET /api/expedientes/:id/documentos` - Documentos del expediente
- [ ] `GET /api/expedientes/:id/historial` - Historial de cambios
- **Archivo:** `server/src/routes/expedientes.routes.ts`

##### **0.2.3 Clientes CRUD** (1 día)
- [ ] `POST /api/clientes` - Crear cliente
- [ ] `GET /api/clientes` - Listar con filtros
- [ ] `GET /api/clientes/:id` - Obtener detalle
- [ ] `PUT /api/clientes/:id` - Actualizar
- [ ] `DELETE /api/clientes/:id` - Soft delete
- [ ] `GET /api/clientes/:id/expedientes` - Expedientes del cliente
- **Archivo:** `server/src/routes/clientes.routes.ts`

##### **0.2.4 Facturas CRUD** (2 días)
- [ ] `POST /api/facturas` - Crear factura
- [ ] `GET /api/facturas` - Listar con filtros
- [ ] `GET /api/facturas/:id` - Obtener detalle
- [ ] `PUT /api/facturas/:id` - Actualizar
- [ ] `DELETE /api/facturas/:id` - Anular factura
- [ ] `POST /api/facturas/:id/lineas` - Añadir línea
- [ ] `POST /api/facturas/:id/pagos` - Registrar pago
- [ ] `GET /api/facturas/:id/pdf` - Generar PDF
- **Archivo:** `server/src/routes/facturas.routes.ts`

##### **0.2.5 Time Tracking CRUD** (1 día)
- [ ] `POST /api/time-tracking` - Crear registro
- [ ] `GET /api/time-tracking` - Listar con filtros
- [ ] `GET /api/time-tracking/:id` - Obtener detalle
- [ ] `PUT /api/time-tracking/:id` - Actualizar
- [ ] `DELETE /api/time-tracking/:id` - Eliminar
- [ ] `GET /api/time-tracking/summary` - Resumen por expediente/usuario
- **Archivo:** `server/src/routes/time-tracking.routes.ts`

##### **0.2.6 Oportunidades CRUD** (1 día)
- [ ] `POST /api/oportunidades` - Crear oportunidad
- [ ] `GET /api/oportunidades` - Listar con filtros
- [ ] `GET /api/oportunidades/:id` - Obtener detalle
- [ ] `PUT /api/oportunidades/:id` - Actualizar
- [ ] `DELETE /api/oportunidades/:id` - Soft delete
- [ ] `POST /api/oportunidades/:id/convert` - Convertir a expediente
- **Archivo:** `server/src/routes/oportunidades.routes.ts`

##### **0.2.7 Dashboard Endpoints** (1 día)
- [ ] `GET /api/dashboard/stats` - KPIs principales
- [ ] `GET /api/dashboard/charts` - Datos para gráficos
- [ ] `GET /api/dashboard/alerts` - Alertas activas
- [ ] `GET /api/dashboard/recent-activity` - Actividad reciente
- **Archivo:** `server/src/routes/dashboard.routes.ts`

**Entregables:**
- ✅ 40+ endpoints REST implementados
- ✅ Controllers, Services y Models completos
- ✅ Validación con Joi/Zod
- ✅ Tests unitarios con Jest
- ✅ Documentación Postman actualizada

---

## FASE 1: CUMPLIMIENTO NORMATIVO (8-10 semanas)
### BLOCKER: Sin esto el sistema NO puede usarse en producción en España

### Task 1.1: Facturación Electrónica Obligatoria España (3-4 semanas)
**Prioridad:** 🔴 CRÍTICA
**Normativa:** Ley Crea y Crece (2022)
**Deadline:** Obligatorio 2026-2027

#### Subtareas:

##### **1.1.1 FacturaE 3.2.2 XML Generator** (1.5 semanas)
- [ ] Estudiar especificación FacturaE 3.2.2
- [ ] Implementar generador XML según esquema XSD
- [ ] Validación de XML contra esquema oficial
- [ ] Firma electrónica XAdES-EPES del XML
- [ ] Tests con facturas de ejemplo
- **Archivo:** `server/src/services/facturae.service.ts`
- **Tiempo:** 1.5 semanas

##### **1.1.2 Integración FACe API SOAP** (1 semana)
- [ ] Configurar cliente SOAP (node-soap)
- [ ] Endpoint de envío a FACe
- [ ] Gestión de certificados digitales
- [ ] Manejo de respuestas y errores
- [ ] Tracking de estado de facturas en FACe
- **Archivo:** `server/src/services/face.service.ts`
- **Tiempo:** 1 semana

##### **1.1.3 Preparación VeriFactu AEAT** (0.5 semanas)
- [ ] Investigar normativa VeriFactu (2026-2027)
- [ ] Diseñar estructura de datos para cumplimiento
- [ ] Implementar generación de hash encadenado
- [ ] Endpoint de reporte a AEAT (preparación)
- **Archivo:** `server/src/services/verifactu.service.ts`
- **Tiempo:** 0.5 semanas

##### **1.1.4 Sellado de Tiempo eIDAS** (1 semana)
- [ ] Integrar con TSA (Time Stamping Authority)
- [ ] Aplicar sellos de tiempo a facturas
- [ ] Validación de sellos de tiempo
- [ ] Almacenamiento de evidencias
- **Archivo:** `server/src/services/timestamp.service.ts`
- **Tiempo:** 1 semana

**Entregables:**
- ✅ Generador FacturaE 3.2.2 XML funcional
- ✅ Integración FACe operativa
- ✅ Infraestructura VeriFactu preparada
- ✅ Sellos de tiempo implementados
- ✅ Tests de certificación pasados

---

### Task 1.2: Conflict Walls y Secreto Profesional (2 semanas)
**Prioridad:** 🔴 CRÍTICA
**Normativa:** LEC, LECrim, Estatuto de la Abogacía
**Impacto:** Viola secreto profesional si no se implementa

#### Subtareas:

##### **1.2.1 Modelo de Datos de Conflictos** (2 días)
- [ ] Crear tabla `ConflictWall`
- [ ] Relación muchos-a-muchos con Expedientes
- [ ] Flag `hasConflict` en Expediente
- [ ] Metadata de conflicto (fecha, motivo, responsable)
- **Archivo:** `server/src/models/ConflictWall.ts`

##### **1.2.2 Motor de Detección de Conflictos** (3 días)
- [ ] Análisis de relaciones directas (cliente común)
- [ ] Análisis de relaciones indirectas (grafo)
- [ ] Verificación de partes opuestas
- [ ] Historial de conflictos resueltos
- **Archivo:** `server/src/services/conflict-detection.service.ts`

##### **1.2.3 Restricciones de Acceso Automáticas** (3 días)
- [ ] Middleware de verificación de conflict walls
- [ ] Filtrado automático de expedientes en conflicto
- [ ] Warnings en UI cuando hay posible conflicto
- [ ] Logs de acceso denegado por conflicto
- **Archivo:** `server/src/middleware/conflict-wall.middleware.ts`

##### **1.2.4 Workflow de Aprobación de Conflictos** (2 días)
- [ ] Interface de revisión de conflictos
- [ ] Aprobación por socio/compliance
- [ ] Documentación de waiver (renuncia)
- [ ] Trazabilidad de decisiones
- **Archivo:** `react-tailwind-app/pages/crm/conflictos/approval/+Page.tsx`

**Entregables:**
- ✅ Conflict walls implementados
- ✅ Restricciones automáticas funcionando
- ✅ Workflow de aprobación operativo
- ✅ Audit trail completo

---

### Task 1.3: MFA Obligatorio (1 semana)
**Prioridad:** 🔴 CRÍTICA
**Normativa:** ENS (Esquema Nacional de Seguridad), GDPR

#### Subtareas:

##### **1.3.1 TOTP (Time-based OTP)** (3 días)
- [ ] Implementar generación de secreto TOTP
- [ ] QR code para Google Authenticator/Authy
- [ ] Verificación de código 6 dígitos
- [ ] Backup codes para recuperación
- **Archivo:** `server/src/services/totp.service.ts`

##### **1.3.2 WebAuthn (Biométrico)** (2 días)
- [ ] Registro de credencial WebAuthn
- [ ] Challenge-response flow
- [ ] Soporte para Touch ID, Face ID, YubiKey
- **Archivo:** `server/src/services/webauthn.service.ts`

##### **1.3.3 Flujo de Login con MFA** (2 días)
- [ ] Modificar login para requerir 2FA
- [ ] Página de verificación MFA
- [ ] Sesiones de confianza (30 días)
- [ ] Forzar MFA para roles críticos (ADMIN, SOCIO)
- **Archivo:** `react-tailwind-app/pages/login/mfa/+Page.tsx`

**Entregables:**
- ✅ TOTP implementado
- ✅ WebAuthn funcional
- ✅ Login con MFA obligatorio
- ✅ Tests de seguridad pasados

---

### Task 1.4: GDPR Compliance Completo (2-3 semanas)
**Prioridad:** 🟡 IMPORTANTE
**Normativa:** RGPD (UE 2016/679)

#### Subtareas:

##### **1.4.1 Portal de Derechos ARCO** (1 semana)
- [ ] Interfaz de solicitud de derechos
- [ ] Workflow de aprobación (48h-30d)
- [ ] Exportación de datos personales (JSON)
- [ ] Rectificación de datos
- [ ] Derecho al olvido (anonimización)
- **Archivo:** `react-tailwind-app/pages/gdpr/arco/+Page.tsx`

##### **1.4.2 Anonimización Automática** (0.5 semanas)
- [ ] Función de anonimización de PII
- [ ] Reemplazo de nombres por pseudónimos
- [ ] Ofuscación de NIFs, emails, teléfonos
- [ ] Preservación de estadísticas agregadas
- **Archivo:** `server/src/utils/anonymization.util.ts`

##### **1.4.3 Gestión de Consentimientos** (0.5 semanas)
- [ ] Modelo de Consentimiento
- [ ] Tracking de finalidades de tratamiento
- [ ] Revocación de consentimiento
- [ ] Audit log de consentimientos
- **Archivo:** `server/src/models/Consent.ts`

##### **1.4.4 Registro de Actividades de Tratamiento** (1 semana)
- [ ] Catálogo de tratamientos (RAT)
- [ ] Análisis de riesgos (DPIA)
- [ ] Exportación para DPO
- [ ] Dashboard de compliance GDPR
- **Archivo:** `react-tailwind-app/pages/gdpr/rat/+Page.tsx`

**Entregables:**
- ✅ Portal ARCO funcional
- ✅ Anonimización automática
- ✅ Gestión de consentimientos
- ✅ Registro de tratamientos completo

---

## FASE 2: FEATURES CORE DEL PRD (8-9 semanas)

### Task 2.1: Sistema de Plazos y Alertas Avanzado (2 semanas)
**Prioridad:** 🟡 ALTA
**Impacto:** Feature diferenciador crítico para despachos

#### Subtareas:

##### **2.1.1 Motor de Cálculo Días Hábiles Judiciales** (1 semana)
- [ ] Calendario de festivos nacionales, autonómicos, locales
- [ ] Reglas de días hábiles judiciales (no sábados, domingos, festivos)
- [ ] Reglas de mes de agosto (inhábil judicial)
- [ ] Cálculo de plazos con regla de cómputo (LEC)
- [ ] API de cálculo: `calcularVencimiento(fechaInicio, diasPlazo, jurisdiccion)`
- **Archivo:** `server/src/services/plazos.service.ts`

##### **2.1.2 Sistema de Alertas Escaladas** (0.5 semanas)
- [ ] Alertas progresivas (7 días, 3 días, 1 día, vencido)
- [ ] Escalado automático (responsable → supervisor → director)
- [ ] Canales múltiples (email, push, SMS)
- [ ] Dashboard de plazos críticos
- **Archivo:** `server/src/jobs/plazos-alerts.job.ts`

##### **2.1.3 Timeline Interactivo de Plazos** (0.5 semanas)
- [ ] Vista tipo Gantt de plazos
- [ ] Filtros por expediente, tipo, urgencia
- [ ] Drag & drop para reprogramar
- [ ] Integración con calendario
- **Archivo:** `react-tailwind-app/pages/plazos/timeline/+Page.tsx`

**Entregables:**
- ✅ Motor de días hábiles operativo
- ✅ Alertas escaladas automáticas
- ✅ Timeline interactivo
- ✅ Integración con expedientes

---

### Task 2.2: Reporting Legal Avanzado (3 semanas)
**Prioridad:** 🟡 ALTA
**Impacto:** Business intelligence para toma de decisiones

#### Subtareas:

##### **2.2.1 Constructor Drag-and-Drop de Reportes** (1.5 semanas)
- [ ] Biblioteca de widgets (tablas, gráficos, KPIs)
- [ ] Editor visual drag-and-drop
- [ ] Preview en tiempo real
- [ ] Guardado de plantillas
- **Archivo:** `react-tailwind-app/pages/dashboard/reportes/builder/+Page.tsx`

##### **2.2.2 Integración Apache Superset o Metabase** (1 semana)
- [ ] Setup de Superset/Metabase en Docker
- [ ] Conexión a MongoDB (vía API)
- [ ] Dashboards predefinidos (rentabilidad, productividad)
- [ ] Embedding en iframe
- **Archivo:** `docker-compose.reporting.yml`

##### **2.2.3 Exportación Avanzada** (0.5 semanas)
- [ ] Exportación Excel con múltiples hojas
- [ ] Exportación PDF con diseño profesional
- [ ] Programación de envíos automáticos
- [ ] Suscripción a reportes
- **Archivo:** `server/src/services/export.service.ts`

**Entregables:**
- ✅ Constructor de reportes funcional
- ✅ Integración BI tool operativa
- ✅ Exportación Excel/PDF avanzada
- ✅ 5+ dashboards predefinidos

---

### Task 2.3: Matriz Completa de Permisos por Rol (1-2 semanas)
**Prioridad:** 🟡 ALTA
**Impacto:** Granularidad de seguridad según PRD

#### Subtareas:

##### **2.3.1 Expansión de Permisos** (3 días)
- [ ] Permisos por MÓDULO (CALENDARIO, RRHH, CONOCIMIENTO)
- [ ] Permisos de EXPORTACIÓN por módulo
- [ ] Permisos de ADMINISTRACIÓN por módulo
- [ ] Separación READ_OWN vs READ_ALL
- **Archivo:** `server/src/models/Permission.ts`

##### **2.3.2 Matriz de Permisos 10x7** (2 días)
- [ ] Tabla 10 roles x 7 módulos
- [ ] Definir permisos específicos por combinación
- [ ] Implementar en código
- [ ] Tests de cada combinación
- **Archivo:** `server/src/config/rbac-matrix.ts`

##### **2.3.3 Restricciones Dinámicas por Contexto** (3 días)
- [ ] Middleware de filtrado contextual
- [ ] Solo expedientes propios vs todos
- [ ] Solo equipo asignado vs todas las áreas
- [ ] Jerarquía organizacional
- **Archivo:** `server/src/middleware/context-filter.middleware.ts`

**Entregables:**
- ✅ 60+ permisos granulares
- ✅ Matriz 10x7 implementada
- ✅ Restricciones contextuales funcionando
- ✅ Tests de RBAC exhaustivos

---

### Task 2.4: Conflict Check Avanzado (2 semanas)
**Prioridad:** 🟡 ALTA
**Impacto:** Compliance y prevención de conflictos

#### Subtareas:

##### **2.4.1 Búsqueda Semántica con Elasticsearch** (1 semana)
- [ ] Índice de entidades (clientes, partes, empresas)
- [ ] Fuzzy matching para nombres similares
- [ ] Análisis de sinónimos y alias
- [ ] Scoring de probabilidad de conflicto
- **Archivo:** `server/src/services/conflict-search.service.ts`

##### **2.4.2 Visualización de Grafo de Relaciones** (0.5 semanas)
- [ ] Implementar D3.js o vis.js
- [ ] Nodos: clientes, expedientes, abogados
- [ ] Aristas: relaciones, conflictos
- [ ] Interactividad (zoom, filtros)
- **Archivo:** `react-tailwind-app/components/ConflictGraph.tsx`

##### **2.4.3 Workflow de Aprobación** (0.5 semanas)
- [ ] Estados: pendiente, aprobado, rechazado, waiver
- [ ] Notificaciones a compliance officer
- [ ] Documentación de decisión
- [ ] Trazabilidad completa
- **Archivo:** `react-tailwind-app/pages/crm/conflictos/workflow/+Page.tsx`

**Entregables:**
- ✅ Búsqueda semántica funcional
- ✅ Grafo de relaciones visualizado
- ✅ Workflow de aprobación operativo
- ✅ Precisión >90% en detección

---

## FASE 3: MÓDULOS COMPLETOS NUEVOS (11-12 semanas)

### Task 3.1: Módulo de Calendario y Agenda (3 semanas)
**Prioridad:** 🟢 MEDIA
**Rutas:** `/calendario/*`

#### Subtareas:

##### **3.1.1 Sincronización CalDAV/Microsoft Graph** (1.5 semanas)
- [ ] Cliente CalDAV (radicale, ownCloud)
- [ ] Integración Microsoft Graph API (Office 365)
- [ ] Sincronización bidireccional de eventos
- [ ] Manejo de conflictos de sincronización
- **Archivo:** `server/src/services/caldav.service.ts`

##### **3.1.2 Vistas Múltiples de Calendario** (1 semana)
- [ ] Vista por abogado (calendario personal)
- [ ] Vista por juzgado (audiencias por juzgado)
- [ ] Vista por expediente (plazos del expediente)
- [ ] Vista mensual, semanal, diaria
- **Archivo:** `react-tailwind-app/pages/calendario/+Page.tsx`

##### **3.1.3 Integración con Plazos Procesales** (0.5 semanas)
- [ ] Auto-creación de eventos desde plazos
- [ ] Sincronización de vencimientos
- [ ] Alertas de calendario
- [ ] Color-coding por urgencia
- **Archivo:** `server/src/services/calendar-plazos.service.ts`

**Entregables:**
- ✅ Sincronización CalDAV/Graph funcional
- ✅ 4 vistas de calendario implementadas
- ✅ Integración con plazos automática
- ✅ Componente Calendar reutilizable

---

### Task 3.2: Módulo de RRHH y Gestión de Personas (4 semanas)
**Prioridad:** 🟢 MEDIA
**Rutas:** `/rrhh/*`

#### Subtareas:

##### **3.2.1 Gestión de Empleados y Contratos** (1 semana)
- [ ] CRUD de empleados
- [ ] Gestión de contratos
- [ ] Documentación laboral
- [ ] Historial profesional
- **Archivo:** `server/src/models/Empleado.ts`

##### **3.2.2 Evaluaciones de Desempeño** (1 semana)
- [ ] Configuración de criterios de evaluación
- [ ] Ciclos de evaluación (trimestral, anual)
- [ ] Autoevaluación y evaluación 360°
- [ ] Reportes de desempeño
- **Archivo:** `react-tailwind-app/pages/rrhh/evaluaciones/+Page.tsx`

##### **3.2.3 Control de Vacaciones y Ausencias** (1 semana)
- [ ] Calendario de vacaciones
- [ ] Solicitud y aprobación de ausencias
- [ ] Cálculo de días disponibles
- [ ] Dashboard de disponibilidad de equipo
- **Archivo:** `react-tailwind-app/pages/rrhh/vacaciones/+Page.tsx`

##### **3.2.4 Gestión de Nóminas** (1 semana)
- [ ] Plantillas de nóminas
- [ ] Cálculo de nóminas (IRPF, Seguridad Social)
- [ ] Generación de nóminas PDF
- [ ] Envío automático por email
- **Archivo:** `server/src/services/payroll.service.ts`

**Entregables:**
- ✅ CRUD de empleados completo
- ✅ Sistema de evaluaciones funcional
- ✅ Control de vacaciones operativo
- ✅ Generador de nóminas implementado

---

### Task 3.3: Base de Conocimiento Legal (4-5 semanas)
**Prioridad:** 🟢 MEDIA
**Rutas:** `/conocimiento/*`

#### Subtareas:

##### **3.3.1 Biblioteca de Documentos Legales** (1.5 semanas)
- [ ] Taxonomía de documentos (leyes, reglamentos, doctrina)
- [ ] Sistema de etiquetado y categorización
- [ ] Buscador full-text con Elasticsearch
- [ ] Versionado de documentos
- **Archivo:** `react-tailwind-app/pages/conocimiento/biblioteca/+Page.tsx`

##### **3.3.2 Base de Datos de Precedentes** (1.5 semanas)
- [ ] CRUD de precedentes judiciales
- [ ] Extracción de datos (tribunal, fecha, resolución)
- [ ] Búsqueda por ponente, materia, jurisdicción
- [ ] Análisis de tendencias jurisprudenciales
- **Archivo:** `server/src/models/Precedente.ts`

##### **3.3.3 Plantillas de Documentos** (1 semana)
- [ ] Biblioteca de plantillas (demandas, escritos, contratos)
- [ ] Editor de plantillas con variables
- [ ] Generación de documentos desde plantilla
- [ ] Control de versiones de plantillas
- **Archivo:** `react-tailwind-app/pages/conocimiento/plantillas/+Page.tsx`

##### **3.3.4 Búsqueda Semántica de Jurisprudencia** (1 semana)
- [ ] Integración con CENDOJ (Centro de Documentación Judicial)
- [ ] Web scraping de jurisprudencia
- [ ] Indexación con Elasticsearch
- [ ] Búsqueda por similitud semántica
- **Archivo:** `server/src/services/jurisprudencia.service.ts`

**Entregables:**
- ✅ Biblioteca de documentos funcional
- ✅ Base de datos de precedentes operativa
- ✅ Sistema de plantillas implementado
- ✅ Búsqueda semántica jurisprudencial

---

## FASE 4: DEVOPS Y OPTIMIZACIÓN (6-7 semanas)

### Task 4.1: CI/CD Pipeline (1 semana)
**Prioridad:** 🟢 BAJA
**Impacto:** Automatización de deployment

#### Subtareas:

##### **4.1.1 GitHub Actions Workflows** (3 días)
- [ ] Workflow de tests (unit, integration)
- [ ] Workflow de linting (ESLint, Prettier)
- [ ] Workflow de build
- [ ] Workflow de deployment (staging, prod)
- **Archivo:** `.github/workflows/ci.yml`

##### **4.1.2 Code Quality Gates** (2 días)
- [ ] SonarQube para análisis de código
- [ ] Coverage mínimo 80%
- [ ] Bloqueo de merge si falla CI
- **Archivo:** `.github/workflows/code-quality.yml`

##### **4.1.3 Deployment Automatizado** (2 días)
- [ ] Deploy a staging en cada push a `develop`
- [ ] Deploy a producción en release tag
- [ ] Rollback automático si falla health check
- **Archivo:** `.github/workflows/deploy.yml`

**Entregables:**
- ✅ CI/CD pipeline funcional
- ✅ Tests automatizados en cada PR
- ✅ Deployment automático configurado

---

### Task 4.2: Kubernetes Orchestration (2 semanas)
**Prioridad:** 🟢 BAJA
**Impacto:** Escalabilidad y alta disponibilidad

#### Subtareas:

##### **4.2.1 Migración de Docker Compose a K8s** (1 semana)
- [ ] Helm charts para cada servicio
- [ ] ConfigMaps y Secrets
- [ ] Persistent Volumes para MongoDB
- [ ] Services y Ingress
- **Archivo:** `k8s/charts/lexerp/`

##### **4.2.2 Auto-scaling y Health Checks** (0.5 semanas)
- [ ] HPA (Horizontal Pod Autoscaler)
- [ ] Liveness y Readiness probes
- [ ] Resource limits y requests
- **Archivo:** `k8s/charts/lexerp/templates/deployment.yaml`

##### **4.2.3 Monitoring y Logging** (0.5 semanas)
- [ ] Prometheus + Grafana para métricas
- [ ] ELK Stack para logs centralizados
- [ ] Alertas de Prometheus
- **Archivo:** `k8s/monitoring/`

**Entregables:**
- ✅ Deployment en Kubernetes funcional
- ✅ Auto-scaling configurado
- ✅ Monitoring completo

---

### Task 4.3: Pruebas Automatizadas (3-4 semanas)
**Prioridad:** 🟢 BAJA
**Impacto:** Confiabilidad y calidad del código

#### Subtareas:

##### **4.3.1 Unit Tests** (1.5 semanas)
- [ ] Tests de services (Jest)
- [ ] Tests de utils
- [ ] Tests de hooks (React Testing Library)
- [ ] Coverage >80%
- **Tiempo:** 1.5 semanas

##### **4.3.2 Integration Tests** (1 semana)
- [ ] Tests de APIs (Supertest)
- [ ] Tests de base de datos
- [ ] Tests de autenticación
- **Tiempo:** 1 semana

##### **4.3.3 E2E Tests** (1.5 semanas)
- [ ] Tests de flujos críticos (Playwright)
- [ ] Login, crear expediente, facturación
- [ ] Tests de RBAC
- [ ] Tests cross-browser
- **Tiempo:** 1.5 semanas

**Entregables:**
- ✅ 200+ unit tests
- ✅ 50+ integration tests
- ✅ 20+ E2E tests
- ✅ Coverage >80%

---

## FASE 5: FEATURES AVANZADOS DEL PRD (6-8 semanas)

### Task 5.1: Integraciones Externas (3-4 semanas)
**Prioridad:** 🟢 MEDIA-BAJA
**Impacto:** Automatización y conectividad

#### Subtareas:

##### **5.1.1 API CIVIL/LEXNET** (2 semanas)
- [ ] Investigar especificación API CIVIL
- [ ] Cliente SOAP para LEXNET
- [ ] Envío de escritos electrónicos
- [ ] Consulta de notificaciones
- [ ] Descarga de resoluciones
- **Archivo:** `server/src/services/lexnet.service.ts`

##### **5.1.2 Integración AEAT** (1 semana)
- [ ] Validación NIF/CIF con AEAT
- [ ] Consulta de certificados digitales
- [ ] Verificación de datos fiscales
- **Archivo:** `server/src/services/aeat.service.ts`

##### **5.1.3 Screening OFAC/PEP** (1 semana)
- [ ] Integración con API de screening
- [ ] Verificación automática de clientes
- [ ] Alertas de riesgo AML
- [ ] Reporte de actividades sospechosas
- **Archivo:** `server/src/services/kyc-aml.service.ts`

**Entregables:**
- ✅ Integración LEXNET funcional
- ✅ Validación AEAT operativa
- ✅ Screening OFAC/PEP implementado

---

### Task 5.2: Features Avanzados de Dashboard (2-3 semanas)
**Prioridad:** 🟢 MEDIA-BAJA

#### Subtareas:

##### **5.2.1 WebSockets en Tiempo Real** (1 semana)
- [ ] Setup Socket.io
- [ ] Notificaciones en tiempo real
- [ ] Updates de KPIs en vivo
- [ ] Indicadores de usuarios conectados
- **Archivo:** `server/src/sockets/dashboard.socket.ts`

##### **5.2.2 Dashboard Personalizable** (1 semana)
- [ ] Widgets drag-and-drop
- [ ] Guardado de layouts por usuario
- [ ] Biblioteca de widgets
- [ ] Export de configuración
- **Archivo:** `react-tailwind-app/pages/dashboard/customize/+Page.tsx`

##### **5.2.3 Análisis Predictivo ML** (1 semana)
- [ ] Predicción de carga de trabajo
- [ ] Estimación de probabilidad de ganar caso
- [ ] Forecast de ingresos
- [ ] Recomendaciones de pricing
- **Archivo:** `server/src/services/ml-predictions.service.ts`

**Entregables:**
- ✅ WebSockets implementados
- ✅ Dashboard personalizable
- ✅ Modelos ML básicos funcionando

---

### Task 5.3: Features Avanzados de Facturación (1 semana)
**Prioridad:** 🟢 MEDIA-BAJA

#### Subtareas:

##### **5.3.1 Aging Report Visual** (2 días)
- [ ] Gráfico de envejecimiento de facturas
- [ ] Categorización por rangos (0-30, 30-60, 60-90, 90+)
- [ ] Dashboard de cartera
- **Archivo:** `react-tailwind-app/pages/facturas/aging/+Page.tsx`

##### **5.3.2 Recordatorios Automatizados** (2 días)
- [ ] Job de envío de recordatorios (cron)
- [ ] Plantillas de emails
- [ ] Escalado de recordatorios (7d, 15d, 30d)
- **Archivo:** `server/src/jobs/payment-reminders.job.ts`

##### **5.3.3 Integración Banca Electrónica** (3 días)
- [ ] Integración con API bancaria (PSD2)
- [ ] Conciliación automática de pagos
- [ ] Actualización de estado de facturas
- **Archivo:** `server/src/services/banking.service.ts`

**Entregables:**
- ✅ Aging report funcional
- ✅ Recordatorios automáticos
- ✅ Conciliación bancaria operativa

---

## RESUMEN DE PLANIFICACIÓN

### Cronograma por Fases

| Fase | Duración | Prioridad | % del PRD |
|------|----------|-----------|-----------|
| **FASE 0: Correcciones Críticas** | 2-3 semanas | 🔴 CRÍTICA | 5% |
| **FASE 1: Cumplimiento Normativo** | 8-10 semanas | 🔴 CRÍTICA | 20% |
| **FASE 2: Features Core** | 8-9 semanas | 🟡 ALTA | 15% |
| **FASE 3: Módulos Nuevos** | 11-12 semanas | 🟢 MEDIA | 30% |
| **FASE 4: DevOps** | 6-7 semanas | 🟢 BAJA | 5% |
| **FASE 5: Features Avanzados** | 6-8 semanas | 🟢 MEDIA-BAJA | 10% |
| **TOTAL** | **41-49 semanas** | | **85%** |

### Recursos Requeridos

#### Equipo Mínimo
- **1 Backend Developer Senior** (full-time, 6-9 meses)
- **1 Frontend Developer** (full-time, 4-6 meses)
- **1 DevOps Engineer** (part-time, 2 meses)
- **1 QA Engineer** (part-time, 3 meses)

#### Equipo Óptimo (Acelerar a 3-4 meses)
- **2 Full-Stack Developers Senior**
- **1 DevOps Engineer**
- **1 QA Engineer**
- **1 Legal/Compliance Consultant** (asesoría)

### Hitos Críticos

| Hito | Fecha Objetivo | Entregable |
|------|----------------|------------|
| **M1: APIs Completas** | Semana 3 | Backend funcional 100% |
| **M2: Compliance CRÍTICO** | Semana 13 | Facturación + Conflict Walls + MFA |
| **M3: Features Core** | Semana 22 | Plazos + Reporting + RBAC completo |
| **M4: Módulos Nuevos** | Semana 34 | Calendario + RRHH + Conocimiento |
| **M5: Producción Ready** | Semana 41 | CI/CD + K8s + Tests >80% |

### Estimación de Costes (1 desarrollador senior)

- **Salario promedio:** €45,000-60,000/año (España)
- **6-9 meses:** €22,500-45,000
- **Infraestructura cloud:** €200-500/mes (€1,200-4,500 total)
- **Licencias/APIs:** €500-2,000 (DocuSign, FACe, AEAT)
- **TOTAL ESTIMADO:** €24,200-51,500

### Riesgos Identificados

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Cambios en normativa VeriFactu | ALTA | ALTO | Arquitectura flexible, monitoreo activo |
| Complejidad LEXNET API | MEDIA | ALTO | POC temprano, consultor externo |
| Retrasos en tests E2E | ALTA | MEDIO | Paralelizar con desarrollo |
| Cambios de requerimientos | MEDIA | MEDIO | Sprints cortos, demos frecuentes |

---

## SIGUIENTE PASO RECOMENDADO

### Acción Inmediata: FASE 0 - Semana 1
1. ✅ Reunión de kickoff con equipo
2. ✅ Setup de repositorio y entorno de desarrollo
3. ✅ **Task 0.1.1**: Unificar enums RBAC (2 días)
4. ✅ **Task 0.2.1**: Implementar Auth endpoints (3 días)
5. ✅ Review y planning de Fase 1

### Entregables Semana 1
- [ ] Enums RBAC unificados backend-frontend
- [ ] Endpoints de autenticación funcionando
- [ ] Plan detallado de Fase 1 aprobado
- [ ] Ambiente de desarrollo configurado

---

**Documento creado:** 2026-02-07
**Versión:** 1.0
**Próxima revisión:** Al completar Fase 0
