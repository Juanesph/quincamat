# 🪵 Quincamat - Optimizador de Cortes

Aplicación web completa para optimización de cortes de placa con gestión de clientes, proyectos e historial.

## Stack
- **Backend:** Node.js + Express
- **Base de datos:** PostgreSQL
- **Frontend:** HTML + CSS + JS (vanilla)
- **Deploy:** Railway

---

## 🚀 Desarrollo Local

### Requisitos
- Node.js 18+
- PostgreSQL instalado localmente

### 1. Clonar y configurar

```bash
git clone <tu-repo>
cd quincamat
```

### 2. Configurar variables de entorno

```bash
cd backend
cp .env.example .env
```

Edita `.env` con tus datos de PostgreSQL local:

```
DATABASE_URL=postgresql://TU_USUARIO:TU_PASSWORD@localhost:5432/quincamat
PORT=3000
NODE_ENV=development
```

### 3. Crear la base de datos local

```bash
psql -U postgres -c "CREATE DATABASE quincamat;"
```

### 4. Instalar dependencias e iniciar

```bash
cd backend
npm install
npm run dev
```

Abre http://localhost:3000 ✅

---

## ☁️ Deploy en Railway (recomendado)

### Paso 1 - Subir a GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/quincamat.git
git push -u origin main
```

### Paso 2 - Crear proyecto en Railway
1. Ve a https://railway.app y crea una cuenta
2. Haz clic en **"New Project"**
3. Selecciona **"Deploy from GitHub repo"**
4. Selecciona tu repositorio

### Paso 3 - Agregar PostgreSQL
1. En tu proyecto Railway, clic en **"New Service"**
2. Selecciona **"Database → PostgreSQL"**
3. Railway creará la DB y automáticamente seteará `DATABASE_URL`

### Paso 4 - Variables de entorno
En Railway > tu servicio > Variables, agrega:
```
NODE_ENV=production
PORT=3000
```
> `DATABASE_URL` ya fue seteado automáticamente por Railway

### Paso 5 - Deploy
Railway hace deploy automático en cada push a `main`. ¡Listo!

---

## 📁 Estructura del Proyecto

```
quincamat/
├── backend/
│   ├── server.js          # Servidor Express principal
│   ├── db.js              # Conexión PostgreSQL + init schema
│   ├── routes/
│   │   ├── clientes.js    # CRUD clientes
│   │   ├── proyectos.js   # CRUD proyectos + piezas
│   │   └── optimizaciones.js  # Historial de optimizaciones
│   ├── .env.example       # Template de variables
│   └── package.json
├── frontend/
│   └── index.html         # App completa (SPA)
├── railway.toml           # Config de deploy
├── package.json           # Root package.json
└── README.md
```

---

## 🔌 API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/clientes | Lista todos los clientes |
| POST | /api/clientes | Crear cliente |
| PUT | /api/clientes/:id | Actualizar cliente |
| DELETE | /api/clientes/:id | Eliminar cliente |
| GET | /api/proyectos | Lista todos los proyectos |
| POST | /api/proyectos | Crear proyecto con piezas |
| GET | /api/proyectos/:id | Detalle con piezas y optimizaciones |
| PUT | /api/proyectos/:id | Actualizar proyecto |
| DELETE | /api/proyectos/:id | Eliminar proyecto |
| GET | /api/optimizaciones | Historial completo |
| POST | /api/optimizaciones | Guardar resultado |
| DELETE | /api/optimizaciones/:id | Eliminar registro |
| GET | /api/health | Health check |

---

## 📦 Base de Datos

```sql
clientes          -- Datos de contacto de clientes
proyectos         -- Órdenes de corte (vinculadas a cliente)
piezas            -- Piezas de cada proyecto
optimizaciones    -- Resultados guardados con JSON del layout
```
# quincamat
