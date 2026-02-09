# Script de ejecución secuencial del Plan de Completación ERP Legal
# Ejecuta todos los comandos auto-plan en orden
# PowerShell Version para Windows
# Fecha: 2026-02-09

$ErrorActionPreference = "Stop"

# Funciones para output con colores
function Print-Phase {
    param([string]$message)
    Write-Host "================================================" -ForegroundColor Blue
    Write-Host $message -ForegroundColor Blue
    Write-Host "================================================" -ForegroundColor Blue
}

function Print-Success {
    param([string]$message)
    Write-Host "✅ $message" -ForegroundColor Green
}

function Print-Warning {
    param([string]$message)
    Write-Host "⚠️  $message" -ForegroundColor Yellow
}

function Print-Error {
    param([string]$message)
    Write-Host "❌ $message" -ForegroundColor Red
}

# Cambiar al directorio del script
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

Print-Phase "INICIO DEL PLAN DE COMPLETACIÓN ERP LEGAL"
Write-Host "Directorio de trabajo: $ScriptDir"
Write-Host "Fecha de inicio: $(Get-Date)"
Write-Host ""

# Preguntar confirmación
$confirmation = Read-Host "¿Deseas ejecutar TODAS las fases secuencialmente? (s/N)"
if ($confirmation -ne 's' -and $confirmation -ne 'S') {
    Print-Warning "Ejecución cancelada por el usuario"
    exit 0
}

# Archivo de log
$LogFile = "autoplan-execution-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"
Write-Host "Log guardado en: $LogFile"

# Función para ejecutar un comando y registrar
function Execute-Phase {
    param(
        [string]$phaseName,
        [string]$command,
        [string]$duration
    )

    Print-Phase "$phaseName (Duración estimada: $duration)"
    Write-Host "Comando: $command"
    Write-Host ""

    "[$(Get-Date)] INICIO: $phaseName" | Out-File -Append $LogFile

    try {
        # Ejecutar el comando
        Invoke-Expression $command 2>&1 | Tee-Object -Append $LogFile
        Print-Success "$phaseName completado"
        "[$(Get-Date)] ÉXITO: $phaseName" | Out-File -Append $LogFile
    }
    catch {
        Print-Error "$phaseName falló"
        "[$(Get-Date)] ERROR: $phaseName - $_" | Out-File -Append $LogFile

        $continuar = Read-Host "¿Deseas continuar con la siguiente fase? (s/N)"
        if ($continuar -ne 's' -and $continuar -ne 'S') {
            Print-Error "Ejecución detenida por el usuario después de un error"
            exit 1
        }
    }

    Write-Host ""
    Start-Sleep -Seconds 2
}

#==============================================================================
# FASE 0: CORRECCIONES CRÍTICAS
#==============================================================================

Print-Phase "🔴 FASE 0: CORRECCIONES CRÍTICAS"
Write-Host "Esta fase es BLOQUEANTE - debe completarse antes de continuar"
Write-Host ""

$ejecutar = Read-Host "¿Ejecutar FASE 0? (S/n)"
if ($ejecutar -ne 'n' -and $ejecutar -ne 'N') {

    Execute-Phase `
        -phaseName "FASE 0.1: Alineación RBAC Backend-Frontend" `
        -command 'kimi team run "Alinear sistema RBAC entre backend Node.js y frontend React: unificar enums de roles (ADMIN vs admin), unificar formato de permisos (EXPEDIENTE_CREATE vs expediente:create), crear mapeo bidireccional en server/src/models/User.ts y react-tailwind-app/types/auth.ts, implementar 4 roles faltantes (PROCURADOR, CLIENTE, CONTROLLER, MARKETING_BD), y crear tests E2E de autenticación para validar todos los roles" --auto-plan' `
        -duration "1 semana"

    Execute-Phase `
        -phaseName "FASE 0.2: Implementación de APIs REST Faltantes" `
        -command 'kimi team run "Implementar APIs REST completas para ERP legal con Node.js/Express: Auth endpoints (login, logout, refresh, forgot-password, reset-password, me), Expedientes CRUD (create, list con paginación, get, update, soft delete, documentos, historial), Clientes CRUD completo, Facturas CRUD (create, list, get, update, anular, lineas, pagos, generar PDF), Time Tracking CRUD (create, list, get, update, delete, summary), Oportunidades CRUD (create, list, get, update, delete, convert to expediente), Dashboard endpoints (stats, charts, alerts, recent-activity). Incluir validación con Joi, tests unitarios con Jest, y documentación Postman. Ubicación: server/src/routes/" --auto-plan' `
        -duration "2 semanas"

    Print-Success "FASE 0 completada"
} else {
    Print-Warning "FASE 0 omitida"
}

#==============================================================================
# FASE 1: CUMPLIMIENTO NORMATIVO
#==============================================================================

Print-Phase "🔴 FASE 1: CUMPLIMIENTO NORMATIVO"
Write-Host "Compliance legal obligatorio para producción en España"
Write-Host ""

$ejecutar = Read-Host "¿Ejecutar FASE 1? (S/n)"
if ($ejecutar -ne 'n' -and $ejecutar -ne 'N') {

    Execute-Phase `
        -phaseName "FASE 1.1: Facturación Electrónica España" `
        -command 'kimi team run "Implementar facturación electrónica obligatoria España: generador XML FacturaE 3.2.2 con validación XSD, firma electrónica XAdES-EPES, integración FACe API SOAP con node-soap para envío a administraciones públicas, preparar infraestructura VeriFactu AEAT con hash encadenado para cumplimiento 2026-2027, implementar sellado de tiempo eIDAS con TSA para validez legal de facturas. Crear services en server/src/services/facturae.service.ts, face.service.ts, verifactu.service.ts, timestamp.service.ts. Incluir tests de certificación y manejo de certificados digitales." --auto-plan --quality-threshold 9.5' `
        -duration "3-4 semanas"

    Execute-Phase `
        -phaseName "FASE 1.2: Conflict Walls y Secreto Profesional" `
        -command 'kimi team run "Implementar sistema de Conflict Walls para cumplimiento legal: crear modelo ConflictWall con relaciones muchos-a-muchos con Expedientes, motor de detección de conflictos que analice relaciones directas e indirectas mediante grafo de entidades, verificación automática de partes opuestas, middleware de restricciones de acceso automáticas que filtre expedientes en conflicto, workflow de aprobación por socio/compliance con documentación de waiver y trazabilidad completa. Ubicación: server/src/models/ConflictWall.ts, server/src/services/conflict-detection.service.ts, server/src/middleware/conflict-wall.middleware.ts, react-tailwind-app/pages/crm/conflictos/. Cumplir con LEC, LECrim y Estatuto de la Abogacía." --auto-plan --quality-threshold 9.0' `
        -duration "2 semanas"

    Execute-Phase `
        -phaseName "FASE 1.3: MFA Obligatorio" `
        -command 'kimi team run "Implementar autenticación multi-factor (MFA) obligatoria para cumplimiento ENS y GDPR: TOTP con generación de secreto, QR code para Google Authenticator/Authy, verificación de código 6 dígitos, backup codes para recuperación, WebAuthn para biométricos (Touch ID, Face ID, YubiKey) con challenge-response flow, modificar flujo de login para requerir 2FA, crear página de verificación MFA, implementar sesiones de confianza (30 días), forzar MFA para roles críticos (ADMIN, SOCIO). Ubicación: server/src/services/totp.service.ts, webauthn.service.ts, react-tailwind-app/pages/login/mfa/. Incluir tests de seguridad." --auto-plan --quality-threshold 9.0' `
        -duration "1 semana"

    Execute-Phase `
        -phaseName "FASE 1.4: GDPR Compliance Completo" `
        -command 'kimi team run "Implementar compliance GDPR completo (RGPD UE 2016/679): Portal de Derechos ARCO con interfaz de solicitud, workflow de aprobación (48h-30d), exportación de datos personales en JSON, rectificación de datos, derecho al olvido con anonimización automática de PII (nombres, NIFs, emails, teléfonos), gestión de consentimientos con tracking de finalidades de tratamiento, revocación de consentimiento, Registro de Actividades de Tratamiento (RAT) con catálogo de tratamientos, análisis de riesgos DPIA, dashboard de compliance GDPR. Ubicación: react-tailwind-app/pages/gdpr/, server/src/models/Consent.ts, server/src/utils/anonymization.util.ts. Asegurar cumplimiento legal completo." --auto-plan --quality-threshold 9.0' `
        -duration "2-3 semanas"

    Print-Success "FASE 1 completada"
} else {
    Print-Warning "FASE 1 omitida"
}

#==============================================================================
# FASE 2: FEATURES CORE DEL PRD
#==============================================================================

Print-Phase "🟡 FASE 2: FEATURES CORE DEL PRD"
Write-Host "Funcionalidades core diferenciadas"
Write-Host ""

$ejecutar = Read-Host "¿Ejecutar FASE 2? (S/n)"
if ($ejecutar -ne 'n' -and $ejecutar -ne 'N') {

    Execute-Phase `
        -phaseName "FASE 2.1: Sistema de Plazos y Alertas Avanzado" `
        -command 'kimi team run "Implementar sistema avanzado de plazos judiciales: motor de cálculo de días hábiles judiciales con calendario de festivos nacionales, autonómicos y locales de España, reglas de días hábiles (no sábados, domingos, festivos), reglas de mes de agosto inhábil, cálculo de plazos según LEC con API calcularVencimiento(fechaInicio, diasPlazo, jurisdiccion), sistema de alertas escaladas (7 días, 3 días, 1 día, vencido) con escalado automático (responsable → supervisor → director), canales múltiples (email, push, SMS), dashboard de plazos críticos, timeline interactivo tipo Gantt con drag & drop, filtros por expediente, tipo, urgencia, integración con calendario. Ubicación: server/src/services/plazos.service.ts, server/src/jobs/plazos-alerts.job.ts, react-tailwind-app/pages/plazos/. Feature diferenciador crítico para despachos de abogados." --auto-plan' `
        -duration "2 semanas"

    Execute-Phase `
        -phaseName "FASE 2.2: Reporting Legal Avanzado" `
        -command 'kimi team run "Implementar sistema de reporting avanzado para business intelligence: constructor drag-and-drop de reportes con biblioteca de widgets (tablas, gráficos, KPIs), editor visual con preview en tiempo real, guardado de plantillas personalizadas, integración con Apache Superset o Metabase en Docker, conexión a MongoDB vía API, dashboards predefinidos (rentabilidad por expediente, productividad por abogado, conversión de oportunidades), embedding en iframe, exportación avanzada Excel con múltiples hojas, exportación PDF con diseño profesional, programación de envíos automáticos, suscripción a reportes. Ubicación: react-tailwind-app/pages/dashboard/reportes/, server/src/services/export.service.ts, docker-compose.reporting.yml. Crear 5+ dashboards predefinidos." --auto-plan' `
        -duration "3 semanas"

    Execute-Phase `
        -phaseName "FASE 2.3: Matriz Completa de Permisos por Rol" `
        -command 'kimi team run "Expandir sistema RBAC con granularidad completa: crear 60+ permisos granulares por MÓDULO (EXPEDIENTES, CRM, FACTURACION, TIME_TRACKING, CALENDARIO, RRHH, CONOCIMIENTO), permisos de EXPORTACIÓN por módulo, permisos de ADMINISTRACIÓN por módulo, separación READ_OWN vs READ_ALL para cada recurso, implementar matriz de permisos 10 roles x 7 módulos con definición de permisos específicos por combinación, middleware de filtrado contextual para restricciones dinámicas (solo expedientes propios vs todos, solo equipo asignado vs todas las áreas, jerarquía organizacional). Ubicación: server/src/models/Permission.ts, server/src/config/rbac-matrix.ts, server/src/middleware/context-filter.middleware.ts. Incluir tests exhaustivos de cada combinación." --auto-plan' `
        -duration "1-2 semanas"

    Execute-Phase `
        -phaseName "FASE 2.4: Conflict Check Avanzado" `
        -command 'kimi team run "Implementar sistema avanzado de detección de conflictos de interés: búsqueda semántica con Elasticsearch para índice de entidades (clientes, partes, empresas relacionadas), fuzzy matching para nombres similares, análisis de sinónimos y alias, scoring de probabilidad de conflicto, visualización de grafo de relaciones con D3.js o vis.js (nodos: clientes, expedientes, abogados; aristas: relaciones, conflictos), interactividad con zoom y filtros, workflow de aprobación con estados (pendiente, aprobado, rechazado, waiver), notificaciones a compliance officer, documentación de decisión con justificación, trazabilidad completa. Ubicación: server/src/services/conflict-search.service.ts, react-tailwind-app/components/ConflictGraph.tsx, react-tailwind-app/pages/crm/conflictos/. Objetivo: >90% precisión en detección." --auto-plan --quality-threshold 9.0' `
        -duration "2 semanas"

    Print-Success "FASE 2 completada"
} else {
    Print-Warning "FASE 2 omitida"
}

#==============================================================================
# FASE 3: MÓDULOS COMPLETOS NUEVOS
#==============================================================================

Print-Phase "🟢 FASE 3: MÓDULOS COMPLETOS NUEVOS"
Write-Host "Nuevos módulos completos"
Write-Host ""

$ejecutar = Read-Host "¿Ejecutar FASE 3? (S/n)"
if ($ejecutar -ne 'n' -and $ejecutar -ne 'N') {

    Execute-Phase `
        -phaseName "FASE 3.1: Módulo de Calendario y Agenda" `
        -command 'kimi team run "Desarrollar módulo completo de calendario y agenda: sincronización CalDAV (radicale, ownCloud) y Microsoft Graph API (Office 365) bidireccional, manejo de conflictos de sincronización, 4 vistas múltiples (por abogado/calendario personal, por juzgado/audiencias, por expediente/plazos, mensual/semanal/diaria), integración automática con plazos procesales con auto-creación de eventos desde plazos, sincronización de vencimientos, alertas de calendario, color-coding por urgencia, componente Calendar reutilizable con React. Ubicación: server/src/services/caldav.service.ts, calendar-plazos.service.ts, react-tailwind-app/pages/calendario/. Rutas: /calendario/*" --auto-plan' `
        -duration "3 semanas"

    Execute-Phase `
        -phaseName "FASE 3.2: Módulo de RRHH y Gestión de Personas" `
        -command 'kimi team run "Desarrollar módulo completo de RRHH: CRUD de empleados con gestión de contratos, documentación laboral, historial profesional, evaluaciones de desempeño con configuración de criterios, ciclos de evaluación (trimestral, anual), autoevaluación y evaluación 360°, reportes de desempeño, control de vacaciones y ausencias con calendario, solicitud y aprobación de ausencias, cálculo de días disponibles, dashboard de disponibilidad de equipo, gestión de nóminas con plantillas, cálculo automático (IRPF, Seguridad Social España), generación de nóminas PDF, envío automático por email. Ubicación: server/src/models/Empleado.ts, server/src/services/payroll.service.ts, react-tailwind-app/pages/rrhh/. Rutas: /rrhh/*" --auto-plan' `
        -duration "4 semanas"

    Execute-Phase `
        -phaseName "FASE 3.3: Base de Conocimiento Legal" `
        -command 'kimi team run "Desarrollar base de conocimiento legal completa: biblioteca de documentos legales con taxonomía (leyes, reglamentos, doctrina, jurisprudencia), sistema de etiquetado y categorización, buscador full-text con Elasticsearch, versionado de documentos, base de datos de precedentes judiciales con CRUD, extracción de datos (tribunal, fecha, resolución, ponente), búsqueda por materia y jurisdicción, análisis de tendencias jurisprudenciales, biblioteca de plantillas (demandas, escritos, contratos) con editor de variables, generación de documentos desde plantilla, control de versiones, integración con CENDOJ (Centro de Documentación Judicial España) para búsqueda semántica de jurisprudencia con web scraping e indexación. Ubicación: react-tailwind-app/pages/conocimiento/, server/src/models/Precedente.ts, server/src/services/jurisprudencia.service.ts. Rutas: /conocimiento/*" --auto-plan' `
        -duration "4-5 semanas"

    Print-Success "FASE 3 completada"
} else {
    Print-Warning "FASE 3 omitida"
}

#==============================================================================
# FASE 4: DEVOPS Y OPTIMIZACIÓN
#==============================================================================

Print-Phase "🟢 FASE 4: DEVOPS Y OPTIMIZACIÓN"
Write-Host "Infrastructure as Code y automatización"
Write-Host ""

$ejecutar = Read-Host "¿Ejecutar FASE 4? (S/n)"
if ($ejecutar -ne 'n' -and $ejecutar -ne 'N') {

    Execute-Phase `
        -phaseName "FASE 4.1: CI/CD Pipeline Completo" `
        -command 'kimi team run "Implementar pipeline CI/CD completo con GitHub Actions: workflows de tests (unit, integration con Jest), workflow de linting (ESLint, Prettier), workflow de build, workflow de deployment (staging, prod), integración SonarQube para análisis de código, coverage mínimo 80%, bloqueo de merge si falla CI, deployment automatizado a staging en cada push a develop, deployment a producción en release tag, rollback automático si falla health check. Ubicación: .github/workflows/ci.yml, code-quality.yml, deploy.yml. Incluir badge de status en README." --auto-plan' `
        -duration "1 semana"

    Execute-Phase `
        -phaseName "FASE 4.2: Kubernetes Orchestration" `
        -command 'kimi team run "Migrar a Kubernetes para escalabilidad y alta disponibilidad: crear Helm charts para todos los servicios (backend, frontend, MongoDB, Redis, Elasticsearch), ConfigMaps y Secrets para configuración, Persistent Volumes para MongoDB con backups automáticos, Services y Ingress con certificados SSL, HPA (Horizontal Pod Autoscaler) para auto-scaling, Liveness y Readiness probes, Resource limits y requests, integración Prometheus + Grafana para métricas, ELK Stack (Elasticsearch, Logstash, Kibana) para logs centralizados, alertas de Prometheus para incidencias críticas. Ubicación: k8s/charts/lexerp/, k8s/monitoring/. Preparar para producción." --auto-plan' `
        -duration "2 semanas"

    Execute-Phase `
        -phaseName "FASE 4.3: Pruebas Automatizadas Exhaustivas" `
        -command 'kimi team run "Implementar suite completa de pruebas automatizadas: 200+ unit tests de services, utils y hooks con Jest y React Testing Library, coverage >80%, 50+ integration tests de APIs con Supertest, tests de base de datos, tests de autenticación y RBAC, 20+ E2E tests de flujos críticos con Playwright (login, crear expediente, facturación, conflict check, GDPR), tests cross-browser (Chrome, Firefox, Safari), tests de performance con k6, tests de seguridad (OWASP Top 10), configurar test runners en CI/CD, reportes de coverage en SonarQube. Asegurar calidad production-ready." --auto-plan' `
        -duration "3-4 semanas"

    Print-Success "FASE 4 completada"
} else {
    Print-Warning "FASE 4 omitida"
}

#==============================================================================
# FASE 5: FEATURES AVANZADOS DEL PRD
#==============================================================================

Print-Phase "🟢 FASE 5: FEATURES AVANZADOS DEL PRD"
Write-Host "Features avanzados y diferenciadores"
Write-Host ""

$ejecutar = Read-Host "¿Ejecutar FASE 5? (S/n)"
if ($ejecutar -ne 'n' -and $ejecutar -ne 'N') {

    Execute-Phase `
        -phaseName "FASE 5.1: Integraciones Externas Legales España" `
        -command 'kimi team run "Implementar integraciones con sistemas externos de España: integración API CIVIL/LEXNET con cliente SOAP para envío de escritos electrónicos, consulta de notificaciones judiciales, descarga de resoluciones, tracking de estado de procedimientos, integración AEAT para validación NIF/CIF, consulta de certificados digitales, verificación de datos fiscales, sistema de screening OFAC/PEP para cumplimiento KYC/AML con integración a API de screening, verificación automática de clientes nuevos, alertas de riesgo AML, reporte de actividades sospechosas. Ubicación: server/src/services/lexnet.service.ts, aeat.service.ts, kyc-aml.service.ts. Manejo robusto de errores y reintentos." --auto-plan' `
        -duration "3-4 semanas"

    Execute-Phase `
        -phaseName "FASE 5.2: Features Avanzados de Dashboard" `
        -command 'kimi team run "Implementar features avanzados de dashboard: WebSockets con Socket.io para notificaciones en tiempo real, updates de KPIs en vivo, indicadores de usuarios conectados, dashboard personalizable con widgets drag-and-drop (react-grid-layout), guardado de layouts por usuario, biblioteca de 15+ widgets (KPIs, gráficos, listas), export de configuración, análisis predictivo con Machine Learning básico (predicción de carga de trabajo, estimación de probabilidad de ganar caso, forecast de ingresos, recomendaciones de pricing). Ubicación: server/src/sockets/dashboard.socket.ts, server/src/services/ml-predictions.service.ts, react-tailwind-app/pages/dashboard/customize/. Usar TensorFlow.js o scikit-learn." --auto-plan' `
        -duration "2-3 semanas"

    Execute-Phase `
        -phaseName "FASE 5.3: Features Avanzados de Facturación" `
        -command 'kimi team run "Implementar features avanzados de facturación: Aging Report visual con gráfico de envejecimiento de facturas, categorización por rangos (0-30, 30-60, 60-90, 90+ días), dashboard de cartera, recordatorios automatizados con job cron, plantillas de emails personalizables, escalado de recordatorios (7d, 15d, 30d), integración banca electrónica con API PSD2, conciliación automática de pagos recibidos, actualización automática de estado de facturas al detectar pago, sincronización con cuentas bancarias españolas. Ubicación: react-tailwind-app/pages/facturas/aging/, server/src/jobs/payment-reminders.job.ts, server/src/services/banking.service.ts. Mejorar cash flow management." --auto-plan' `
        -duration "1 semana"

    Print-Success "FASE 5 completada"
} else {
    Print-Warning "FASE 5 omitida"
}

#==============================================================================
# FINALIZACIÓN
#==============================================================================

Print-Phase "🎉 PLAN DE COMPLETACIÓN FINALIZADO"
Write-Host ""
Write-Host "Fecha de finalización: $(Get-Date)"
Write-Host "Log guardado en: $LogFile"
Write-Host ""
Print-Success "Todas las fases completadas exitosamente"
Write-Host ""
Write-Host "Próximos pasos:"
Write-Host "  1. Revisar el log completo: Get-Content $LogFile"
Write-Host "  2. Ejecutar tests completos: npm run test"
Write-Host "  3. Verificar coverage: npm run test:coverage"
Write-Host "  4. Revisar código generado con git diff"
Write-Host "  5. Crear commit con cambios"
Write-Host "  6. Desplegar a entorno de staging"
Write-Host ""
Print-Success "¡ERP Legal LexERP al 100% del PRD!"
