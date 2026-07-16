# ZYRON GE — MVP

Este repositorio contiene la estructura inicial para el MVP de ZYRON GE.

Alcance del MVP:
- Inicio de sesión
- Dashboard principal
- CRM para administrar prospectos
- Catálogo de productos
- Chat con IA
- Recomendación automática de productos
- Seguimiento automático
- Historial de conversaciones
- Panel de estadísticas

Estructura:
- `/server` — API backend (Node.js + TypeScript + Prisma)
- `/client` — Frontend (React + Vite + TypeScript)
- `docker-compose.yml` — Postgres para desarrollo
- `.env.example` — variables de entorno de ejemplo

Primeros pasos (desarrollo en local):

1. Copiar variables de entorno:

```bash
cp .env.example .env
cd server && cp .env.example .env
```

2. Levantar Postgres con Docker Compose:

```bash
docker-compose up -d
```

3. Instalar dependencias y ejecutar servicios:

```bash
# En terminal 1 (backend)
cd server
npm install
npm run dev

# En terminal 2 (frontend)
cd client
npm install
npm run dev
```

4. Ejecutar migraciones (Prisma) después de configurar `DATABASE_URL` en `server/.env`.

---
Solicita aprobación cuando quieras que empiece a implementar las APIs y páginas básicas.
