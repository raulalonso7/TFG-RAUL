# 🛒 Marketplace TFG DAW - Raúl Alonso

Plataforma de compraventa y subastas desarrollada como Trabajo Fin de Grado del ciclo formativo de Desarrollo de Aplicaciones Web (DAW).

## 📋 Descripción

Aplicación web full-stack que permite a los usuarios:
- Comprar y vender productos
- Participar en subastas
- Gestionar favoritos (likes)
- Subir productos con imágenes (Cloudinary)
- Autenticación con JWT
- Panel de administración

## 🛠️ Tecnologías

| Stack | Tecnologías |
|-------|-------------|
| **Frontend** | React 18, TypeScript, Vite, React Router |
| **Backend** | Node.js, Express |
| **Base de datos** | PostgreSQL |
| **Autenticación** | JWT (jsonwebtoken), bcryptjs |
| **Imágenes** | Cloudinary |
| **Pagos** | PayPal (integrado) |

## 📁 Estructura del proyecto

```
├── backend/                 # API REST
│   ├── config/              # Configuración (Cloudinary)
│   ├── database/            # Conexión a la base de datos
│   ├── middleware/          # Auth, admin
│   ├── routes/              # Rutas API
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── searchRoutes.js
│   │   ├── likes.js
│   │   └── adminRoutes.js
│   └── server.js
│
├── frontend/                # Aplicación React
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── assets/styles/
│   └── public/
│
└── Documentación/           # Memoria y diagramas del TFG
```

## 🚀 Instalación

### Requisitos previos

- Node.js 18+ 
- PostgreSQL
- Cuenta en [Cloudinary](https://cloudinary.com) (para imágenes)

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/tfg-daw-raul-alonso.git
cd tfg-daw-raul-alonso
```

### 2. Configurar el Backend

```bash
cd backend
npm install
```

Crear archivo `.env` en la raíz del proyecto (o dentro de `backend/` según tu configuración):

```env
# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=tfg_daw_db

# JWT
JWT_SECRET=tu_clave_secreta_muy_segura

# Cloudinary (opcional para desarrollo)
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

### 3. Configurar la Base de datos

1. Crear la base de datos en PostgreSQL:

```sql
CREATE DATABASE tfg_daw_db;
```

2. Crear las tablas necesarias (esquema) mediante migraciones o scripts SQL propios. El esquema incluye tablas como `usuario`, `productos`, `subasta`, `puja`, `likes`, etc.

### 4. Configurar el Frontend

```bash
cd frontend
npm install
```

Crear archivo `.env` en `frontend/` (opcional, para apuntar a tu API):

```env
VITE_API_URL=http://localhost:5000/api
```

## ▶️ Ejecución

### Desarrollo

**Terminal 1 - Backend:**
```bash
cd backend
node server.js
# o con nodemon: npx nodemon server.js
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:5000/api  

### Producción

```bash
# Backend
cd backend && node server.js

# Frontend (build estático)
cd frontend && npm run build
# Servir la carpeta dist/ con un servidor estático
```

## 📦 Despliegue en Render

### Backend

1. Crear **Web Service** en Render
2. Conectar tu repositorio GitHub
3. Configurar:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`

### Base de datos

1. Crear **PostgreSQL** en Render
2. Copiar las variables de entorno (Internal Database URL)
3. Añadirlas al Web Service del backend:
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`
4. Crear las tablas en la base de datos (esquema propio) usando un cliente como pgAdmin o DBeaver con la External Database URL

### Frontend

1. Crear **Static Site** en Render
2. Configurar:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
3. Añadir variable de entorno:
   - `VITE_API_URL` = URL de tu backend (ej: `https://tu-backend.onrender.com/api`)

## 📌 Variables de entorno

### Backend

| Variable | Descripción | Requerido |
|----------|-------------|-----------|
| DB_HOST | Host de PostgreSQL | Sí |
| DB_PORT | Puerto (5432) | Sí |
| DB_USER | Usuario de la BD | Sí |
| DB_PASSWORD | Contraseña | Sí |
| DB_NAME | Nombre de la BD | Sí |
| JWT_SECRET | Clave para firmar tokens | Sí |
| CLOUDINARY_CLOUD_NAME | Cloudinary | Sí (subida imágenes) |
| CLOUDINARY_API_KEY | Cloudinary | Sí |
| CLOUDINARY_API_SECRET | Cloudinary | Sí |
| FRONTEND_URL | URL del frontend (CORS) | En producción |

### Frontend

| Variable | Descripción |
|----------|-------------|
| VITE_API_URL | URL base de la API |

## 🔌 API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/products` | Listar productos |
| GET | `/api/products/:id` | Detalle de producto |
| POST | `/api/products` | Crear producto (auth) |
| DELETE | `/api/products/:id` | Eliminar producto (auth) |
| GET | `/api/search/products?q=` | Buscar productos |
| POST | `/api/auth/register` | Registro |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Usuario actual (auth) |
| POST | `/api/likes` | Añadir like (auth) |
| DELETE | `/api/likes/:productId` | Quitar like (auth) |

## 👤 Autor

**Raúl Alonso** - Trabajo Fin de Grado - DAW

## 📄 Licencia

Este proyecto es de uso académico como Trabajo Fin de Grado.
