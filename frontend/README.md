# TPVBurger - Frontend

React + TypeScript + Vite.

```bash
npm install
cp .env.example .env   # opcional: solo si el backend no está en http://localhost:8081
npm run dev            # http://localhost:5173
npm run build          # comprueba tipos y genera dist/
```

El backend debe estar en marcha (ver `docker-compose.yml` y `backend/`).
El puerto 5173 está fijado porque el backend solo permite ese origen por CORS.
