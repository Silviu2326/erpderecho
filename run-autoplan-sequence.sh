#!/bin/bash

# Script de ejecución secuencial del Plan de Completación ERP Legal
# Ejecuta todos los comandos auto-plan en orden
# Fecha: 2026-02-09

set -e  # Salir si cualquier comando falla

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir con color
print_phase() {
    echo -e "${BLUE}===================================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}===================================================${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Verificar que estamos en el directorio correcto
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

print_phase "INICIO DEL PLAN DE COMPLETACIÓN ERP LEGAL"
echo "Directorio de trabajo: $SCRIPT_DIR"
echo "Fecha de inicio: $(date)"
echo ""

# Preguntar confirmación
read -p "¿Deseas ejecutar TODAS las fases secuencialmente? (s/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Ss]$ ]]; then
    print_warning "Ejecución cancelada por el usuario"
    exit 0
fi

# Archivo de log
LOG_FILE="autoplan-execution-$(date +%Y%m%d-%H%M%S).log"
echo "Log guardado en: $LOG_FILE"

# Función para ejecutar un comando y registrar
execute_phase() {
    local phase_name="$1"
    local command="$2"
    local duration="$3"

    print_phase "$phase_name (Duración estimada: $duration)"
    echo "Comando: $command"
    echo ""

    echo "[$(date)] INICIO: $phase_name" >> "$LOG_FILE"

    # Ejecutar el comando
    if eval "$command" 2>&1 | tee -a "$LOG_FILE"; then
        print_success "$phase_name completado"
        echo "[$(date)] ÉXITO: $phase_name" >> "$LOG_FILE"
    else
        print_error "$phase_name falló"
        echo "[$(date)] ERROR: $phase_name" >> "$LOG_FILE"

        read -p "¿Deseas continuar con la siguiente fase? (s/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Ss]$ ]]; then
            print_error "Ejecución detenida por el usuario después de un error"
            exit 1
        fi
    fi

    echo ""
    sleep 2
}

#==============================================================================
# FASE 0: CORRECCIONES CRÍTICAS
#==============================================================================

print_phase "🔴 FASE 0: CORRECCIONES CRÍTICAS"
echo "Esta fase es BLOQUEANTE - debe completarse antes de continuar"
echo ""

read -p "¿Ejecutar FASE 0? (S/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then

    execute_phase \
        "FASE 0.1: Alineación RBAC Backend-Frontend" \
        'kimi team run "Alinear sistema RBAC entre backend Node.js y frontend React: unificar enums de roles (ADMIN vs admin), unificar formato de permisos (EXPEDIENTE_CREATE vs expediente:create), crear mapeo bidireccional en server/src/models/User.ts y react-tailwind-app/types/auth.ts, implementar 4 roles faltantes (PROCURADOR, CLIENTE, CONTROLLER, MARKETING_BD), y crear tests E2E de autenticación para validar todos los roles" --auto-plan' \
        "1 semana"

    execute_phase \
        "FASE 0.2: Implementación de APIs REST Faltantes" \
        'kimi team run "Implementar APIs REST completas para ERP legal con Node.js/Express: Auth endpoints (login, logout, refresh, forgot-password, reset-password, me), Expedientes CRUD (create, list con paginación, get, update, soft delete, documentos, historial), Clientes CRUD completo, Facturas CRUD (create, list, get, update, anular, lineas, pagos, generar PDF), Time Tracking CRUD (create, list, get, update, delete, summary), Oportunidades CRUD (create, list, get, update, delete, convert to expediente), Dashboard endpoints (stats, charts, alerts, recent-activity). Incluir validación con Joi, tests unitarios con Jest, y documentación Postman. Ubicación: server/src/routes/" --auto-plan' \
        "2 semanas"

    print_success "FASE 0 completada"
else
    print_warning "FASE 0 omitida"
fi

#==============================================================================
# FASE 1: CUMPLIMIENTO NORMATIVO
#==============================================================================

print_phase "🔴 FASE 1: CUMPLIMIENTO NORMATIVO"
echo "Compliance legal obligatorio para producción en España"
echo ""

read -p "¿Ejecutar FASE 1? (S/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then

    execute_phase \
        "FASE 1.1: Facturación Electrónica España" \
        'kimi team run "Implementar facturación electrónica obligatoria España: generador XML FacturaE 3.2.2 con validación XSD, firma electrónica XAdES-EPES, integración FACe API SOAP con node-soap para envío a administraciones públicas, preparar infraestructura VeriFactu AEAT con hash encadenado para cumplimiento 2026-2027, implementar sellado de tiempo eIDAS con TSA para validez legal de facturas. Crear services en server/src/services/facturae.service.ts, face.service.ts, verifactu.service.ts, timestamp.service.ts. Incluir tests de certificación y manejo de certificados digitales." --auto-plan --quality-threshold 9.5' \
        "3-4 semanas"

    execute_phase \
        "FASE 1.2: Conflict Walls y Secreto Profesional" \
        'kimi team run "Implementar sistema de Conflict Walls para cumplimiento legal: crear modelo ConflictWall con relaciones muchos-a-muchos con Expedientes, motor de detección de conflictos que analice relaciones directas e indirectas mediante grafo de entidades, verificación automática de partes opuestas, middleware de restricciones de acceso automáticas que filtre expedientes en conflicto, workflow de aprobación por socio/compliance con documentación de waiver y trazabilidad completa. Ubicación: server/src/models/ConflictWall.ts, server/src/services/conflict-detection.service.ts, server/src/middleware/conflict-wall.middleware.ts, react-tailwind-app/pages/crm/conflictos/. Cumplir con LEC, LECrim y Estatuto de la Abogacía." --auto-plan --quality-threshold 9.0' \
        "2 semanas"

    execute_phase \
        "FASE 1.3: MFA Obligatorio" \
        'kimi team run "Implementar autenticación multi-factor (MFA) obligatoria para cumplimiento ENS y GDPR: TOTP con generación de secreto, QR code para Google Authenticator/Authy, verificación de código 6 dígitos, backup codes para recuperación, WebAuthn para biométricos (Touch ID, Face ID, YubiKey) con challenge-response flow, modificar flujo de login para requerir 2FA, crear página de verificación MFA, implementar sesiones de confianza (30 días), forzar MFA para roles críticos (ADMIN, SOCIO). Ubicación: server/src/services/totp.service.ts, webauthn.service.ts, react-tailwind-app/pages/login/mfa/. Incluir tests de seguridad." --auto-plan --quality-threshold 9.0' \
        "1 semana"

    execute_phase \
        "FASE 1.4: GDPR Compliance Completo" \
        'kimi team run "Implementar compliance GDPR completo (RGPD UE 2016/679): Portal de Derechos ARCO con interfaz de solicitud, workflow de aprobación (48h-30d), exportación de datos personales en JSON, rectificación de datos, derecho al olvido con anonimización automática de PII (nombres, NIFs, emails, teléfonos), gestión de consentimientos con tracking de finalidades de tratamiento, revocación de consentimiento, Registro de Actividades de Tratamiento (RAT) con catálogo de tratamientos, análisis de riesgos DPIA, dashboard de compliance GDPR. Ubicación: react-tailwind-app/pages/gdpr/, server/src/models/Consent.ts, server/src/utils/anonymization.util.ts. Asegurar cumplimiento legal completo." --auto-plan --quality-threshold 9.0' \
        "2-3 semanas"

    print_success "FASE 1 completada"
else
    print_warning "FASE 1 omitida"
fi

#==============================================================================
# FASE 2: FEATURES CORE DEL PRD
#==============================================================================

print_phase "🟡 FASE 2: FEATURES CORE DEL PRD"
echo "Funcionalidades core diferenciadas"
echo ""

read -p "¿Ejecutar FASE 2? (S/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then

    execute_phase \
        "FASE 2.1: Sistema de Plazos y Alertas Avanzado" \
        'kimi team run "Implementar sistema avanzado de plazos judiciales: motor de cálculo de días hábiles judiciales con calendario de festivos nacionales, autonómicos y locales de España, reglas de días hábiles (no sábados, domingos, festivos), reglas de mes de agosto inhábil, cálculo de plazos según LEC con API calcularVencimiento(fechaInicio, diasPlazo, jurisdiccion), sistema de alertas escaladas (7 días, 3 días, 1 día, vencido) con escalado automático (responsable → supervisor → director), canales múltiples (email, push, SMS), dashboard de plazos críticos, timeline interactivo tipo Gantt con drag & drop, filtros por expediente, tipo, urgencia, integración con calendario. Ubicación: server/src/services/plazos.service.ts, server/src/jobs/plazos-alerts.job.ts, react-tailwind-app/pages/plazos/. Feature diferenciador crítico para despachos de abogados." --auto-plan' \
        "2 semanas"

    execute_phase \
        "FASE 2.2: Reporting Legal Avanzado" \
        'kimi team run "Implementar sistema de reporting avanzado para business intelligence: constructor drag-and-drop de reportes con biblioteca de widgets (tablas, gráficos, KPIs), editor visual con preview en tiempo real, guardado de plantillas personalizadas, integración con Apache Superset o Metabase en Docker, conexión a MongoDB vía API, dashboards predefinidos (rentabilidad por expediente, productividad por abogado, conversión de oportunidades), embedding en iframe, exportación avanzada Excel con múltiples hojas, exportación PDF con diseño profesional, programación de envíos automáticos, suscripción a reportes. Ubicación: react-tailwind-app/pages/dashboard/reportes/, server/src/services/export.service.ts, docker-compose.reporting.yml. Crear 5+ dashboards predefinidos." --auto-plan' \
        "3 semanas"

    execute_phase \
        "FASE 2.3: Matriz Completa de Permisos por Rol" \
        'kimi team run "Expandir sistema RBAC con granularidad completa: crear 60+ permisos granulares por MÓDULO (EXPEDIENTES, CRM, FACTURACION, TIME_TRACKING, CALENDARIO, RRHH, CONOCIMIENTO), permisos de EXPORTACIÓN por módulo, permisos de ADMINISTRACIÓN por módulo, separación READ_OWN vs READ_ALL para cada recurso, implementar matriz de permisos 10 roles x 7 módulos con definición de permisos específicos por combinación, middleware de filtrado contextual para restricciones dinámicas (solo expedientes propios vs todos, solo equipo asignado vs todas las áreas, jerarquía organizacional). Ubicación: server/src/models/Permission.ts, server/src/config/rbac-matrix.ts, server/src/middleware/context-filter.middleware.ts. Incluir tests exhaustivos de cada combinación." --auto-plan' \
        "1-2 semanas"

    execute_phase \
        "FASE 2.4: Conflict Check Avanzado" \
        'kimi team run "Implementar sistema avanzado de detección de conflictos de interés: búsqueda semántica con Elasticsearch para índice de entidades (clientes, partes, empresas relacionadas), fuzzy matching para nombres similares, análisis de sinónimos y alias, scoring de probabilidad de conflicto, visualización de grafo de relaciones con D3.js o vis.js (nodos: clientes, expedientes, abogados; aristas: relaciones, conflictos), interactividad con zoom y filtros, workflow de aprobación con estados (pendiente, aprobado, rechazado, waiver), notificaciones a compliance officer, documentación de decisión con justificación, trazabilidad completa. Ubicación: server/src/services/conflict-search.service.ts, react-tailwind-app/components/ConflictGraph.tsx, react-tailwind-app/pages/crm/conflictos/. Objetivo: >90% precisión en detección." --auto-plan --quality-threshold 9.0' \
        "2 semanas"

    print_success "FASE 2 completada"
else
    print_warning "FASE 2 omitida"
fi

#==============================================================================
# FASE 3: MÓDULOS COMPLETOS NUEVOS
#==============================================================================

print_phase "🟢 FASE 3: MÓDULOS COMPLETOS NUEVOS"
echo "Nuevos módulos completos"
echo ""

read -p "¿Ejecutar FASE 3? (S/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then

    execute_phase \
        "FASE 3.1: Módulo de Calendario y Agenda" \
        'kimi team run "Desarrollar módulo completo de calendario y agenda: sincronización CalDAV (radicale, ownCloud) y Microsoft Graph API (Office 365) bidireccional, manejo de conflictos de sincronización, 4 vistas múltiples (por abogado/calendario personal, por juzgado/audiencias, por expediente/plazos, mensual/semanal/diaria), integración automática con plazos procesales con auto-creación de eventos desde plazos, sincronización de vencimientos, alertas de calendario, color-coding por urgencia, componente Calendar reutilizable con React. Ubicación: server/src/services/caldav.service.ts, calendar-plazos.service.ts, react-tailwind-app/pages/calendario/. Rutas: /calendario/*" --auto-plan' \
        "3 semanas"

    execute_phase \
        "FASE 3.2: Módulo de RRHH y Gestión de Personas" \
        'kimi team run "Desarrollar módulo completo de RRHH: CRUD de empleados con gestión de contratos, documentación laboral, historial profesional, evaluaciones de desempeño con configuración de criterios, ciclos de evaluación (trimestral, anual), autoevaluación y evaluación 360°, reportes de desempeño, control de vacaciones y ausencias con calendario, solicitud y aprobación de ausencias, cálculo de días disponibles, dashboard de disponibilidad de equipo, gestión de nóminas con plantillas, cálculo automático (IRPF, Seguridad Social España), generación de nóminas PDF, envío automático por email. Ubicación: server/src/models/Empleado.ts, server/src/services/payroll.service.ts, react-tailwind-app/pages/rrhh/. Rutas: /rrhh/*" --auto-plan' \
        "4 semanas"

    execute_phase \
        "FASE 3.3: Base de Conocimiento Legal" \
        'kimi team run "Desarrollar base de conocimiento legal completa: biblioteca de documentos legales con taxonomía (leyes, reglamentos, doctrina, jurisprudencia), sistema de etiquetado y categorización, buscador full-text con Elasticsearch, versionado de documentos, base de datos de precedentes judiciales con CRUD, extracción de datos (tribunal, fecha, resolución, ponente), búsqueda por materia y jurisdicción, análisis de tendencias jurisprudenciales, biblioteca de plantillas (demandas, escritos, contratos) con editor de variables, generación de documentos desde plantilla, control de versiones, integración con CENDOJ (Centro de Documentación Judicial España) para búsqueda semántica de jurisprudencia con web scraping e indexación. Ubicación: react-tailwind-app/pages/conocimiento/, server/src/models/Precedente.ts, server/src/services/jurisprudencia.service.ts. Rutas: /conocimiento/*" --auto-plan' \
        "4-5 semanas"

    print_success "FASE 3 completada"
else
    print_warning "FASE 3 omitida"
fi

#==============================================================================
# FASE 4: DEVOPS Y OPTIMIZACIÓN
#==============================================================================

print_phase "🟢 FASE 4: DEVOPS Y OPTIMIZACIÓN"
echo "Infrastructure as Code y automatización"
echo ""

read -p "¿Ejecutar FASE 4? (S/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then

    execute_phase \
        "FASE 4.1: CI/CD Pipeline Completo" \
        'kimi team run "Implementar pipeline CI/CD completo con GitHub Actions: workflows de tests (unit, integration con Jest), workflow de linting (ESLint, Prettier), workflow de build, workflow de deployment (staging, prod), integración SonarQube para análisis de código, coverage mínimo 80%, bloqueo de merge si falla CI, deployment automatizado a staging en cada push a develop, deployment a producción en release tag, rollback automático si falla health check. Ubicación: .github/workflows/ci.yml, code-quality.yml, deploy.yml. Incluir badge de status en README." --auto-plan' \
        "1 semana"

    execute_phase \
        "FASE 4.2: Kubernetes Orchestration" \
        'kimi team run "Migrar a Kubernetes para escalabilidad y alta disponibilidad: crear Helm charts para todos los servicios (backend, frontend, MongoDB, Redis, Elasticsearch), ConfigMaps y Secrets para configuración, Persistent Volumes para MongoDB con backups automáticos, Services y Ingress con certificados SSL, HPA (Horizontal Pod Autoscaler) para auto-scaling, Liveness y Readiness probes, Resource limits y requests, integración Prometheus + Grafana para métricas, ELK Stack (Elasticsearch, Logstash, Kibana) para logs centralizados, alertas de Prometheus para incidencias críticas. Ubicación: k8s/charts/lexerp/, k8s/monitoring/. Preparar para producción." --auto-plan' \
        "2 semanas"

    execute_phase \
        "FASE 4.3: Pruebas Automatizadas Exhaustivas" \
        'kimi team run "Implementar suite completa de pruebas automatizadas: 200+ unit tests de services, utils y hooks con Jest y React Testing Library, coverage >80%, 50+ integration tests de APIs con Supertest, tests de base de datos, tests de autenticación y RBAC, 20+ E2E tests de flujos críticos con Playwright (login, crear expediente, facturación, conflict check, GDPR), tests cross-browser (Chrome, Firefox, Safari), tests de performance con k6, tests de seguridad (OWASP Top 10), configurar test runners en CI/CD, reportes de coverage en SonarQube. Asegurar calidad production-ready." --auto-plan' \
        "3-4 semanas"

    print_success "FASE 4 completada"
else
    print_warning "FASE 4 omitida"
fi

#==============================================================================
# FASE 5: FEATURES AVANZADOS DEL PRD
#==============================================================================

print_phase "🟢 FASE 5: FEATURES AVANZADOS DEL PRD"
echo "Features avanzados y diferenciadores"
echo ""

read -p "¿Ejecutar FASE 5? (S/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then

    execute_phase \
        "FASE 5.1: Integraciones Externas Legales España" \
        'kimi team run "Implementar integraciones con sistemas externos de España: integración API CIVIL/LEXNET con cliente SOAP para envío de escritos electrónicos, consulta de notificaciones judiciales, descarga de resoluciones, tracking de estado de procedimientos, integración AEAT para validación NIF/CIF, consulta de certificados digitales, verificación de datos fiscales, sistema de screening OFAC/PEP para cumplimiento KYC/AML con integración a API de screening, verificación automática de clientes nuevos, alertas de riesgo AML, reporte de actividades sospechosas. Ubicación: server/src/services/lexnet.service.ts, aeat.service.ts, kyc-aml.service.ts. Manejo robusto de errores y reintentos." --auto-plan' \
        "3-4 semanas"

    execute_phase \
        "FASE 5.2: Features Avanzados de Dashboard" \
        'kimi team run "Implementar features avanzados de dashboard: WebSockets con Socket.io para notificaciones en tiempo real, updates de KPIs en vivo, indicadores de usuarios conectados, dashboard personalizable con widgets drag-and-drop (react-grid-layout), guardado de layouts por usuario, biblioteca de 15+ widgets (KPIs, gráficos, listas), export de configuración, análisis predictivo con Machine Learning básico (predicción de carga de trabajo, estimación de probabilidad de ganar caso, forecast de ingresos, recomendaciones de pricing). Ubicación: server/src/sockets/dashboard.socket.ts, server/src/services/ml-predictions.service.ts, react-tailwind-app/pages/dashboard/customize/. Usar TensorFlow.js o scikit-learn." --auto-plan' \
        "2-3 semanas"

    execute_phase \
        "FASE 5.3: Features Avanzados de Facturación" \
        'kimi team run "Implementar features avanzados de facturación: Aging Report visual con gráfico de envejecimiento de facturas, categorización por rangos (0-30, 30-60, 60-90, 90+ días), dashboard de cartera, recordatorios automatizados con job cron, plantillas de emails personalizables, escalado de recordatorios (7d, 15d, 30d), integración banca electrónica con API PSD2, conciliación automática de pagos recibidos, actualización automática de estado de facturas al detectar pago, sincronización con cuentas bancarias españolas. Ubicación: react-tailwind-app/pages/facturas/aging/, server/src/jobs/payment-reminders.job.ts, server/src/services/banking.service.ts. Mejorar cash flow management." --auto-plan' \
        "1 semana"

    print_success "FASE 5 completada"
else
    print_warning "FASE 5 omitida"
fi

#==============================================================================
# FINALIZACIÓN
#==============================================================================

print_phase "🎉 PLAN DE COMPLETACIÓN FINALIZADO"
echo ""
echo "Fecha de finalización: $(date)"
echo "Log guardado en: $LOG_FILE"
echo ""
print_success "Todas las fases completadas exitosamente"
echo ""
echo "Próximos pasos:"
echo "  1. Revisar el log completo: cat $LOG_FILE"
echo "  2. Ejecutar tests completos: npm run test"
echo "  3. Verificar coverage: npm run test:coverage"
echo "  4. Revisar código generado con git diff"
echo "  5. Crear commit con cambios"
echo "  6. Desplegar a entorno de staging"
echo ""
print_success "¡ERP Legal LexERP al 100% del PRD!"
