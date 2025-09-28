# Productos App — Fastify + PostgreSQL + Frontend

Full-stack para **crear/listar/eliminar** productos. Backend **Fastify**, DB **PostgreSQL**, frontend **HTML+JS (fetch)**. Infraestructura **Docker Compose**. Incluye **migraciones** y **Swagger UI**.

## Estructura
```
backend/ (API, conexión PG, migraciones, .env.example)
frontend/ (index.html, app.js)
docker-compose.yml
```
.env único (en `backend/.env`), también usado por el contenedor de Postgres.

## Variables (backend/.env)
```
POSTGRES_USER=appuser
POSTGRES_PASSWORD=apppass
POSTGRES_DB=appdb

PGHOST=db
PGPORT=5432
PGDATABASE=appdb
PGUSER=appuser
PGPASSWORD=apppass

PORT=3000
HOST=0.0.0.0
```

## Puesta en marcha (Docker)
```bash
cp backend/.env.example backend/.env
docker compose build
docker compose up -d db
docker compose run --rm backend npm run migrate
docker compose up -d backend
curl http://localhost:3000/productos   # verificación
```
- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/docs`

## Endpoints
- **GET** `/productos` → lista
- **POST** `/productos` → `{ nombre, precio }` → 201/400
- **DELETE** `/productos/:id` → 200/404

## Frontend
Abrir `frontend/index.html` (Live Server). Consume `http://localhost:3000` con fetch.

## Seguridad (básico)
- **No** subas `backend/.env` (usa `.gitignore`).
- Cambia `POSTGRES_PASSWORD/PGPASSWORD` en prod.
- CORS abierto en dev; en prod fija tu dominio.
- Si no necesitas clientes externos, comenta `5432:5432` en `docker-compose.yml`.

## .gitignore (raíz)
```
node_modules/
backend/.env
*.log
*.doc
*.docx
*.pdf
.vscode/
.DS_Store
Thumbs.db
```
