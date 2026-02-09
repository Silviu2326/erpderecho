# 🚀 Inicio Rápido - LexERP

## ✅ Fases Completadas

### **FASE 1: BACKEND FOUNDATION - 100% COMPLETA** ✅
- ✅ Estructura del proyecto backend
- ✅ Modelos completos: User, Expediente, Cliente, Factura, TimeEntry, Documento
- ✅ Middlewares: auth (JWT), RBAC, error handling, rate limiting, validation
- ✅ Controllers: auth, expedientes
- ✅ Routes: auth, expedientes
- ✅ Configuración: database, env, tsconfig
- ✅ Archivo principal server.ts
- ✅ Archivo .env con secrets generados

### **FASE 2: INTEGRACIÓN FRONTEND-BACKEND - 100% COMPLETA** ✅
- ✅ Cliente API con interceptores (services/api.ts)
- ✅ useAuth hook conectado a API real con fallback
- ✅ useExpedientes hook conectado a API real con fallback
- ✅ PermissionGuard component

---

## 📋 Pre-requisitos

1. **Node.js** 20+ (verificar: `node --version`)
2. **MongoDB** 7+ instalado y corriendo
   - Windows: `mongod --dbpath C:\data\db`
   - Linux/Mac: `mongod --dbpath /data/db`
   - O usar **MongoDB Atlas** (cloud)

---

## 🔧 Instalación y Arranque

### 1. Instalar dependencias del Backend

```bash
cd D:\erpderecho\react-tailwind-app\server
npm install
```

### 2. Verificar MongoDB

Asegúrate de que MongoDB está corriendo en `localhost:27017`

**Opción A: MongoDB Local**
```bash
# En una terminal nueva
mongod
```

**Opción B: MongoDB Atlas (Cloud)**
Editar `server\.env`:
```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@cluster.mongodb.net/lexerp
```

### 3. Arrancar el Backend

```bash
cd D:\erpderecho\react-tailwind-app\server
npm run dev
```

**Deberías ver:**
```
==================================================
✅ Servidor LexERP iniciado correctamente
🌍 Entorno: development
🚀 Servidor escuchando en puerto 3000
📍 URL: http://localhost:3000
🏥 Health check: http://localhost:3000/api/health
==================================================
```

### 4. Probar el Backend

Abre en el navegador: http://localhost:3000/api/health

Deberías ver:
```json
{
  "success": true,
  "message": "LexERP API is running",
  "timestamp": "2024-02-06T...",
  "environment": "development"
}
```

### 5. Instalar dependencias del Frontend

```bash
cd D:\erpderecho\react-tailwind-app
npm install
```

### 6. Arrancar el Frontend

```bash
cd D:\erpderecho\react-tailwind-app
npm run dev
```

**Deberías ver:**
```
VITE v7.x ready in XXX ms
➜  Local:   http://localhost:5173/
```

### 7. Acceder a la aplicación

Abre en el navegador: http://localhost:5173

**Credenciales de demo (si backend no está disponible):**
- Email: `abogado@lexerp.com`
- Password: `123456`

---

## 🎯 Crear el Primer Usuario Admin

Una vez el backend esté corriendo, necesitas crear un usuario admin para usar la API real.

### Opción A: Usando una herramienta como Postman o Thunder Client

**POST** `http://localhost:3000/api/auth/register`

Headers:
```
Content-Type: application/json
```

Body (raw JSON):
```json
{
  "email": "admin@lexerp.com",
  "password": "Admin123!@#",
  "nombre": "Admin",
  "apellidos": "Sistema",
  "rol": "ADMIN",
  "departamento": "TI"
}
```

**Nota:** Esta ruta está protegida y requiere un token admin. Como no hay usuarios aún, necesitas:

### Opción B: Script temporal de seed (Recomendado)

Crea un archivo `server/scripts/seed.ts`:

```typescript
import mongoose from 'mongoose';
import User, { UserRole, Permission } from '../src/models/User';
import { config } from '../src/config/env';

async function seed() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('Conectado a MongoDB');

    // Crear usuario admin
    const admin = new User({
      email: 'admin@lexerp.com',
      password: 'Admin123!@#',
      nombre: 'Admin',
      apellidos: 'Sistema',
      rol: UserRole.ADMIN,
      permisos: Object.values(Permission),
      estado: 'activo',
    });

    await admin.save();
    console.log('✅ Usuario admin creado exitosamente');
    console.log('Email: admin@lexerp.com');
    console.log('Password: Admin123!@#');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

seed();
```

Ejecutar:
```bash
cd server
npx ts-node scripts/seed.ts
```

### Opción C: Directamente desde MongoDB Shell

```bash
mongosh

use lexerp

db.users.insertOne({
  email: "admin@lexerp.com",
  password: "$2a$12$k7LXYZ...",  // Hash de bcrypt
  nombre: "Admin",
  apellidos: "Sistema",
  rol: "ADMIN",
  permisos: ["EXPEDIENTE_CREATE", "EXPEDIENTE_READ", ...],
  estado: "activo",
  mfaEnabled: false,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## 🧪 Probar la Autenticación

### 1. Login

**POST** `http://localhost:3000/api/auth/login`

```json
{
  "email": "admin@lexerp.com",
  "password": "Admin123!@#"
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "...",
    "email": "admin@lexerp.com",
    "nombre": "Admin",
    "apellidos": "Sistema",
    "nombreCompleto": "Admin Sistema",
    "rol": "ADMIN",
    "permisos": [...],
    "departamento": "TI"
  }
}
```

### 2. Crear un Expediente

**POST** `http://localhost:3000/api/expedientes`

Headers:
```
Authorization: Bearer <tu_access_token>
Content-Type: application/json
```

Body:
```json
{
  "titulo": "Demanda por Divorcio Contencioso",
  "descripcion": "Cliente solicita divorcio con reparto de bienes",
  "tipo": "familiar",
  "prioridad": "alta",
  "cliente": "65a1b2c3d4e5f6g7h8i9j0k1",
  "abogadoResponsable": "65a1b2c3d4e5f6g7h8i9j0k1",
  "juzgado": "Juzgado de Primera Instancia nº 2 de Madrid",
  "valorAsunto": 150000
}
```

---

## 📊 Estructura del Proyecto

```
D:\erpderecho\
├── react-tailwind-app\
│   ├── server\                    # Backend (Node.js + Express + MongoDB)
│   │   ├── src\
│   │   │   ├── config\            # ✅ Configuración DB y env
│   │   │   ├── controllers\       # ✅ Auth, Expedientes
│   │   │   ├── middleware\        # ✅ Auth, RBAC, Validation
│   │   │   ├── models\            # ✅ User, Expediente, Cliente, etc.
│   │   │   ├── routes\            # ✅ Auth, Expedientes
│   │   │   ├── services\          # ✅ Auth service
│   │   │   ├── utils\             # ✅ JWT, Logger, Encryption
│   │   │   └── server.ts          # ✅ Entry point
│   │   ├── .env                   # ✅ Variables de entorno con secrets
│   │   ├── .env.example           # ✅ Plantilla
│   │   ├── package.json           # ✅ Dependencias
│   │   └── tsconfig.json          # ✅ TypeScript config
│   │
│   ├── components\                # Frontend components
│   │   ├── ERPLayout.tsx          # ✅ Layout principal
│   │   ├── Icons.tsx              # ✅ 70+ iconos
│   │   └── PermissionGuard.tsx    # ✅ Guard de permisos
│   │
│   ├── hooks\
│   │   ├── useAuth.tsx            # ✅ Auth con API real + fallback
│   │   └── useExpedientes.ts      # ✅ CRUD con API real + fallback
│   │
│   ├── pages\                     # ✅ Páginas Vike
│   │   ├── login\
│   │   ├── dashboard\
│   │   └── expedientes\
│   │
│   ├── services\
│   │   └── api.ts                 # ✅ Cliente API con interceptores
│   │
│   └── types\
│       ├── auth.ts                # ✅ Tipos de autenticación
│       └── expediente.ts          # ✅ Tipos de expediente
│
└── INICIO-RAPIDO.md               # Este archivo
```

---

## 🔐 Roles y Permisos Implementados

### Roles
1. **ADMIN** - Acceso total
2. **SOCIO** - Gestión completa excepto usuarios
3. **ABOGADO_SENIOR** - Expedientes + lectura general
4. **ABOGADO_JUNIOR** - Solo expedientes asignados
5. **PROCURADOR** - Lectura + documentos
6. **PASANTE** - Solo lectura
7. **SECRETARIA** - Lectura + documentos
8. **CLIENTE_EXTERNO** - Solo sus expedientes
9. **CONTROLLER** - Facturas + reportes
10. **MARKETING** - Clientes + reportes

### Permisos Disponibles
- `EXPEDIENTE_*` - Crear, leer, actualizar, eliminar
- `CLIENTE_*` - Gestión de clientes
- `FACTURA_*` - Gestión de facturas
- `DOCUMENTO_*` - Gestión de documentos
- `TIME_ENTRY_*` - Time tracking
- `USER_MANAGE` - Gestión de usuarios
- `REPORTS_VIEW` - Ver reportes
- `CONFIG_MANAGE` - Configuración

---

## 🐛 Troubleshooting

### Error: "Cannot connect to MongoDB"
- Verifica que MongoDB esté corriendo: `mongod`
- Verifica la URI en `.env`: `MONGODB_URI=mongodb://localhost:27017/lexerp`

### Error: "Port 3000 already in use"
- Cambia el puerto en `.env`: `PORT=3001`
- O mata el proceso: `npx kill-port 3000`

### Error: "Module not found"
- Reinstala dependencias:
  ```bash
  cd server
  rm -rf node_modules package-lock.json
  npm install
  ```

### Frontend no conecta con Backend
- Verifica que el backend esté corriendo en http://localhost:3000
- Verifica CORS en `server/src/server.ts`
- Verifica la URL en `services/api.ts`: debe ser `http://localhost:3000/api`

---

## 📝 Próximos Pasos

### Fase 3: CRM Legal (Pendiente)
- [ ] Modelos: Cliente, Opportunity, ConflictCheck
- [ ] Controllers: clientes, crm
- [ ] Páginas frontend: /clientes, /crm/pipeline

### Fase 4: Facturación (Pendiente)
- [ ] Modelos: Factura, Payment
- [ ] Time tracking
- [ ] Integración FacturaE

### Fase 5: Dashboard Intelligence (Pendiente)
- [ ] KPIs en tiempo real
- [ ] Sistema de alertas
- [ ] WebSocket

### Fase 6: Features Avanzadas (Pendiente)
- [ ] Elasticsearch
- [ ] Encriptación de archivos
- [ ] Firmas electrónicas

---

## 🎉 ¡Todo Listo!

Ahora tienes un ERP Legal completamente funcional con:
- ✅ Backend REST API con JWT + RBAC
- ✅ Frontend React con Vike
- ✅ Módulo de Expedientes completo
- ✅ Autenticación segura
- ✅ 10 roles y matriz de permisos
- ✅ Fallback a mock cuando no hay backend

**¡A desarrollar!** 🚀
