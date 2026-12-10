# 📋 Lynxus Task - Gestor de Tareas Colaborativo

Sistema completo de gestión de proyectos y tareas con autenticación, comentarios y colaboración en equipo.

## 🚀 Stack Tecnológico

### Backend
- **FastAPI** 0.121.2 - Framework web moderno y rápido
- **PostgreSQL** 15 - Base de datos relacional
- **SQLAlchemy** 2.0.44 - ORM para Python
- **Alembic** 1.17.1 - Migraciones de base de datos
- **Pydantic** 2.12.4 - Validación de datos
- **JWT** - Autenticación basada en tokens
- **Uvicorn** 0.38.0 - Servidor ASGI

### Frontend
- **Next.js** 16.0.1 - Framework React con App Router
- **React** 19.2.0 - Biblioteca UI
- **Material-UI** 7.3.5 - Componentes UI
- **TypeScript** 5 - Tipado estático
- **React Toastify** - Notificaciones

### Infraestructura
- **Docker** & **Docker Compose** - Contenedorización
- **PostgreSQL** - Base de datos en contenedor
- **Nginx** (producción) - Servidor web

## 📁 Estructura del Proyecto

```
LYNXUS_PRUEBA_TECNICA/
├── BD/                          # Backend (FastAPI)
│   ├── alembic/                # Migraciones de base de datos
│   │   ├── versions/          # Scripts de migración
│   │   └── env.py            # Configuración Alembic
│   ├── app/
│   │   ├── api/
│   │   │   ├── dependencies.py
│   │   │   └── routes/       # Endpoints REST
│   │   ├── core/
│   │   │   ├── auth.py       # Lógica de autenticación
│   │   │   ├── config.py     # Configuración
│   │   │   ├── database.py   # Conexión DB
│   │   │   └── security.py   # Seguridad
│   │   ├── crud/             # Operaciones CRUD
│   │   ├── models/           # Modelos SQLAlchemy
│   │   ├── schemas/          # Esquemas Pydantic
│   │   ├── scripts/
│   │   │   └── seed.py       # Datos de ejemplo
│   │   └── main.py           # Punto de entrada
│   ├── Dockerfile            # Imagen Docker backend
│   ├── requirements.txt      # Dependencias Python
│   └── alembic.ini          # Config Alembic
│
├── Front/apps/web/           # Frontend (Next.js)
│   ├── src/
│   │   ├── app/             # App Router
│   │   │   ├── (protected)/ # Rutas protegidas
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── features/        # Componentes por feature
│   │   │   ├── projectComponents/
│   │   │   ├── taskComponents/
│   │   │   ├── userComponents/
│   │   │   └── universalComponents/
│   │   ├── providers/       # Providers React
│   │   ├── routes/         # Configuración rutas
│   │   └── theme/          # Tema Material-UI
│   ├── Dockerfile          # Imagen Docker frontend
│   ├── package.json
│   └── next.config.ts
│
├── packages/shared/         # Código compartido
├── docker-compose.yml       # Orquestación de servicios
├── .gitignore
└── README.md               # Este archivo
```

## 🔧 Requisitos Previos

- **Git**
- Para Docker: **Docker Desktop** con Docker Compose v2.
- Para desarrollo local: **PostgreSQL** 15, **Node.js** 20 LTS con npm y **Python** 3.11+.

Los comandos de esta guía asumen Windows y PowerShell. El README está dentro de `src`; ejecuta primero `Set-Location src` desde la carpeta raíz del repositorio.

## ⚡ Inicio Rápido con Docker (Recomendado)

### 1. Clonar el repositorio y entrar a `src`

```powershell
git clone https://github.com/DarioSC00/LYNXUS_PRUEBA_TECNICA.git
Set-Location LYNXUS_PRUEBA_TECNICA\src
```

### 2. Iniciar los servicios

```powershell
docker compose up --build
```

Esto inicia:
- **PostgreSQL** en `localhost:5432`
- **Backend API** en `http://localhost:8000`
- **Frontend Web** en `http://localhost:3000`
- **pgAdmin** en `http://localhost:5050` (usuario `ruben.salazar@lynxus.biz`, contraseña `admin`)

Las migraciones se aplican al iniciar la API. Para crear datos de prueba, abre otra terminal en `src` y ejecuta:

```powershell
docker compose exec api python -m app.scripts.seed
```

> **Atención:** el seed elimina los usuarios, proyectos, tareas y comentarios existentes en esa base antes de cargar los ejemplos. Úsalo solo en una base de desarrollo que puedas borrar.

### 3. Acceder a la aplicación

- **Aplicación**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs
- **API Redoc**: http://localhost:8000/redoc

### 4. Datos de prueba

Después de ejecutar el seed, puedes iniciar sesión con:

```
Email: ruben@example.com
Password: password123

Email: maria@example.com
Password: password123
```

## 🛠️ Desarrollo Local (Sin Docker)

### 1. Instalar y preparar PostgreSQL

Instala PostgreSQL 15 para Windows y configura una contraseña para el usuario `postgres`. Desde pgAdmin o `psql`, crea una base vacía llamada `tasks_db`:

```sql
CREATE DATABASE tasks_db;
```

Si prefieres usar PowerShell y la ruta de instalación predeterminada:

```powershell
& 'C:\Program Files\PostgreSQL\15\bin\psql.exe' -U postgres -d postgres -c "CREATE DATABASE tasks_db;"
```

Si la base ya existe, no vuelvas a ejecutar ese comando.

### 2. Configurar y ejecutar el backend

Desde la carpeta raíz del repositorio:

```powershell
Set-Location src\BD

# Crear entorno virtual e instalar paquetes
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Crear el archivo de configuración local
Copy-Item .env.example .env
notepad .env
```

En `BD\.env`, ajusta `DATABASE_URL` con la contraseña definida al instalar PostgreSQL. Por ejemplo:

```env
DATABASE_URL=postgresql://postgres:TU_CONTRASENA@localhost:5432/tasks_db
JWT_SECRET=usa-una-clave-local-de-al-menos-32-caracteres
```

Aplica migraciones y, opcionalmente, carga datos de prueba:

```powershell
& .\.venv\Scripts\python.exe -m alembic upgrade head
$env:PYTHONIOENCODING = 'utf-8'
& .\.venv\Scripts\python.exe -m app.scripts.seed
```

> **Atención:** el seed borra primero los datos existentes de usuarios, proyectos, tareas y comentarios de `tasks_db`. Ejecútalo solo cuando quieras reiniciar los datos locales.

Inicia la API desde `src\BD`:

```powershell
& .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Deja esa terminal abierta.

### 3. Configurar y ejecutar el frontend

Abre otra terminal y ejecuta desde la raíz del repositorio:

```powershell
Set-Location src\Front\apps\web
npm ci
Set-Content -Path .env.local -Value 'NEXT_PUBLIC_API_URL=http://127.0.0.1:8000' -Encoding ascii
npm run dev
```

Deja también esta terminal abierta. Abre http://localhost:3000; la documentación de la API está en http://localhost:8000/docs.

Para detener los servidores locales, presiona `Ctrl+C` en cada terminal. PostgreSQL puede seguir ejecutándose como servicio de Windows.

## 🗄️ Base de Datos

### Migraciones con Alembic

```bash
cd BD

# Ver estado actual
alembic current

# Ver historial
alembic history

# Crear nueva migración (autogenerada)
alembic revision --autogenerate -m "descripción"

# Aplicar migraciones
alembic upgrade head

# Revertir última migración
alembic downgrade -1

# Revertir todas las migraciones
alembic downgrade base
```

### Modelo de Datos

- **User**: Usuarios del sistema (id, email, password_hash, name, created_at)
- **Project**: Proyectos (id, name, description, owner_id, archived, created_at)
- **Task**: Tareas (id, title, description, status, priority, due_date, project_id, assignee_id, created_at, updated_at)
- **Comment**: Comentarios (id, body, task_id, author_id, created_at)
- **project_members**: Relación muchos a muchos entre Project y User

## 📚 API Endpoints

### Autenticación
- `POST /users/register` - Registrar nuevo usuario
- `POST /users/login` - Iniciar sesión (devuelve JWT)

### Proyectos
- `GET /projects?q=&page=&page_size=` - Listar proyectos (paginado, búsqueda)
- `POST /projects` - Crear proyecto
- `GET /projects/{id}` - Obtener detalles
- `PATCH /projects/{id}` - Actualizar proyecto
- `DELETE /projects/{id}` - Eliminar/archivar proyecto

### Tareas
- `GET /projects/{id}/tasks?status=&priority=&q=` - Listar tareas por proyecto
- `POST /projects/{id}/tasks` - Crear tarea
- `GET /tasks/{id}` - Obtener detalles
- `PATCH /tasks/{id}` - Actualizar tarea
- `DELETE /tasks/{id}` - Eliminar tarea
- `GET /tasks?q=&status=&priority=` - Listar todas las tareas

### Comentarios
- `GET /tasks/{id}/comments` - Listar comentarios de tarea
- `POST /tasks/{id}/comments` - Crear comentario
- `DELETE /comments/{id}` - Eliminar comentario (solo autor)

### Miembros de Proyecto
- `GET /projects/{id}/members` - Listar miembros
- `POST /projects/{id}/members` - Agregar miembro
- `DELETE /projects/{id}/members/{user_id}` - Remover miembro

## 🎨 Características Principales

### Autenticación y Seguridad
- ✅ Registro de usuarios con validación
- ✅ Login con JWT (tokens de 60 minutos)
- ✅ Contraseñas hasheadas con bcrypt
- ✅ Rutas protegidas en frontend y backend
- ✅ Refresh automático de sesión

### Gestión de Proyectos
- ✅ CRUD completo de proyectos
- ✅ Búsqueda y paginación
- ✅ Archivado de proyectos
- ✅ Gestión de miembros del equipo
- ✅ Sistema de permisos (owner)

### Gestión de Tareas
- ✅ CRUD completo de tareas
- ✅ Estados: Todo, Doing, Done
- ✅ Prioridades: Low, Medium, High
- ✅ Fechas de vencimiento
- ✅ Asignación de responsables
- ✅ Filtros por estado, prioridad, vencidas
- ✅ Búsqueda por título

### Comentarios
- ✅ Comentarios en tareas y proyectos
- ✅ Solo el autor puede eliminar sus comentarios
- ✅ Timestamps y avatares

### UX/UI
- ✅ Interfaz responsive (Material-UI)
- ✅ Tema morado con gradientes
- ✅ Modales unificados XL
- ✅ Confirmaciones antes de eliminar
- ✅ Indicadores de carga
- ✅ Notificaciones toast
- **Notificaciones:** Las notificaciones en cliente se implementan con `React-Toastify`.
- ✅ Navegación por teclado

## 🧪 Pruebas

Las dependencias de pruebas no están incluidas en `requirements.txt`. Desde `src\BD`, instálalas en el entorno virtual y ejecuta las pruebas:

```powershell
& .\.venv\Scripts\python.exe -m pip install pytest httpx
& .\.venv\Scripts\python.exe -m pytest
```

El frontend no tiene actualmente un script de pruebas configurado en `package.json`.

## 📦 Docker Commands

Ejecuta estos comandos desde `src`:

```powershell
# Levantar servicios en primer plano
docker compose up

# Levantar en segundo plano
docker compose up -d

# Reconstruir imágenes
docker compose up --build

# Ver logs
docker compose logs -f

# Ver logs de un servicio
docker compose logs -f api

# Parar servicios; conserva los datos de PostgreSQL
docker compose down

# Parar y eliminar volúmenes (BORRA los datos de PostgreSQL)
docker compose down -v

# Ejecutar comando en contenedor
docker compose exec api sh
docker compose exec web sh

# Ver estado de servicios
docker compose ps
```

## 🔍 Troubleshooting

### Error: "Puerto ya en uso"
```powershell
# Ver qué proceso usa un puerto
netstat -ano | findstr :8000

# Detener ese proceso o cambiar el puerto publicado en docker-compose.yml
```

### Error de conexión a base de datos
```powershell
# En Docker: comprobar el estado de los servicios
docker compose ps

# En Docker: revisar los logs de PostgreSQL
docker compose logs db

# En desarrollo local: confirmar que el servicio PostgreSQL está iniciado
Get-Service postgresql-x64-15
```

### Migraciones no se aplican
```powershell
# Entrar al contenedor de la API
docker compose exec api sh

# Ejecutar migraciones manualmente
docker compose exec api alembic upgrade head
```

### Error CORS o el login no responde

- Confirma que la API está disponible en `http://127.0.0.1:8000/` y que el frontend está usando `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`.
- Después de editar `.env` o `.env.local`, reinicia el servidor correspondiente.
- Revisa los logs de la API; un error del backend durante la petición puede aparecer en el navegador como un problema CORS.

## 🚀 Despliegue

### Variables de Entorno de Producción

**Backend (.env):**
```env
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=<generar-clave-segura-min-32-chars>
JWT_EXPIRES_IN=3600
DEBUG=False
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=https://api.tupagina.com
```

## 📝 Decisiones Técnicas

### ¿Por qué PostgreSQL en lugar de MySQL?
- Requisito obligatorio de la prueba técnica
- Mejor soporte para JSON, arrays y tipos avanzados
- ACID completo y mejor manejo de concurrencia
- Excelente rendimiento en queries complejas

### ¿Por qué Next.js App Router?
- SSR y SSG nativos para mejor SEO
- Routing basado en archivos (más intuitivo)
- React Server Components
- Mejor performance out-of-the-box

### ¿Por qué Material-UI?
- Componentes pre-construidos y accesibles
- Tema personalizable (gradiente morado)
- Responsive por defecto
- Documentación extensa

### ¿Por qué Docker?
- Entorno consistente entre desarrollo y producción
- Fácil setup (un solo comando)
- Aislamiento de servicios
- Escalabilidad

## 🗺️ Roadmap

### Implementado ✅
- [x] Autenticación y autorización
- [x] CRUD completo de proyectos, tareas, comentarios
- [x] Paginación y búsqueda
- [x] Filtros avanzados
- [x] Miembros de equipo
- [x] UI responsive con Material-UI
- [x] Docker + PostgreSQL + Alembic
- [x] Migraciones automáticas

### Pendiente 🔄
- [ ] Tests unitarios backend (pytest)
- [ ] Tests frontend (Jest/React Testing Library)
- [ ] CI/CD con GitHub Actions
- [ ] Internacionalización (i18n)
- [ ] WebSockets para actualizaciones en tiempo real
- [ ] Notificaciones push
- [ ] Export a PDF/Excel
- [ ] Dashboard con estadísticas
- [ ] Drag & drop para tareas

## 👥 Autor

**Dario Santacruz**
- GitHub: [@DarioSC00](https://github.com/DarioSC00)
- Repositorio: [LYNXUS_PRUEBA_TECNICA](https://github.com/DarioSC00/LYNXUS_PRUEBA_TECNICA)

## 📄 Licencia

Este proyecto fue desarrollado como prueba técnica para Lynxus.

---

⭐ Si te gustó este proyecto, ¡dale una estrella en GitHub!
