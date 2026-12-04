# TPVBurger

TPVBurger es un TPV web para una hamburguesería.

**Incremento 1:** autenticación con roles (`ADMIN` y `CAMARERO`) y gestión de la carta: ver los productos por categorías, buscar y dar de alta productos.

## Tecnologías

- **Backend:** Java 21, Spring Boot 3.4.3, Spring Data JPA, Spring Security con JWT y springdoc (Swagger).
- **Base de datos:** PostgreSQL 16 en Docker.
- **Frontend:** React, TypeScript y Vite.
- **Tests:** JUnit, Mockito y MockMvc.

## Arquitectura

El backend sigue una arquitectura hexagonal con tres capas: `domain` (modelos y reglas), `application` (casos de uso y puertos) e `infrastructure` (persistencia, seguridad y API REST). Los diagramas están en [docs/diagramas/](docs/diagramas/).

## Requisitos previos

- Java 21
- Maven
- Node.js con npm (20.19 o superior, o 22.12 o superior, por Vite)
- Docker (en Windows, Docker Desktop abierto y en marcha antes de arrancar la base de datos)

## Cómo arrancarlo

### 1. Base de datos

Antes de arrancar la base de datos hay que tener Docker Desktop abierto y en marcha (en Windows, esperar a que indique que el motor está funcionando); si no, el comando `docker compose up -d` falla porque no puede conectar con Docker.

Desde la raíz del repositorio:

```bash
docker compose up -d
```

Se crea el contenedor `tpvburger-db` (PostgreSQL 16, base `tpvburger`) publicado en el puerto **5433** del equipo, para no chocar con un PostgreSQL local que ya use el 5432. Al arrancar, el backend crea las tablas (`schema.sql`) y carga los datos de prueba (`data.sql`).

### 2. Backend

Desde `backend/`, en el puerto **8081**:

```bash
mvn spring-boot:run
```

La clave con la que se firman los tokens JWT se lee de la variable de entorno `JWT_SECRET`.

- **Si no se define**, se usa una clave de desarrollo incluida en `application.properties`. La aplicación arranca, pero esa clave es pública, así que solo sirve en local.
- **En cualquier despliegue real debe definirse**, con al menos 32 caracteres. Con una clave más corta la aplicación no arranca.

Para definirla antes de arrancar:

```bash
# Git Bash
export JWT_SECRET="cambia-esto-por-una-clave-larga-de-al-menos-32-caracteres"
```

```powershell
# PowerShell
$env:JWT_SECRET = "cambia-esto-por-una-clave-larga-de-al-menos-32-caracteres"
```

La conexión a la base de datos usa por defecto el usuario y la contraseña `tpvburger`, que pueden cambiarse con las variables `DB_USER` y `DB_PASSWORD`.

### 3. Frontend

Desde `frontend/`, en el puerto **5173**:

```bash
npm install
npm run dev
```

La URL del backend se toma de la variable `VITE_API_URL`. El archivo `.env` se crea a partir de `.env.example`:

```bash
# Git Bash
cp .env.example .env
```

```powershell
# PowerShell
Copy-Item .env.example .env
```

Es opcional: si no existe, se usa `http://localhost:8081`. Solo hace falta para cambiar esa URL. El archivo `.env` no se sube al repositorio.

El puerto 5173 está fijado porque el backend solo permite ese origen por CORS. Si estuviera ocupado, Vite no arranca.

Con todo en marcha, la aplicación está en http://localhost:5173.

## Usuarios de prueba

| Usuario    | Contraseña    | Rol        |
|------------|---------------|------------|
| `admin`    | `admin123`    | `ADMIN`    |
| `camarero` | `camarero123` | `CAMARERO` |

Solo para desarrollo. Hay que cambiarlos o eliminarlos de `backend/src/main/resources/data.sql` antes de desplegar. Lo mismo ocurre con las credenciales de la base de datos de `docker-compose.yml` (`tpvburger` / `tpvburger`).

Permisos: ambos roles pueden ver la carta; solo `ADMIN` puede crear productos.

## Documentación de la API

Con el backend en marcha, Swagger está en http://localhost:8081/swagger-ui.html.

Para probar los endpoints protegidos:

1. Abrir `POST /api/auth/login`, pulsar **Try it out** e introducir un usuario y contraseña de prueba.
2. Copiar el valor de `token` de la respuesta.
3. Pulsar **Authorize** (arriba a la derecha) y pegar el token, sin escribir `Bearer`.

Desde ese momento, Swagger envía el token en todas las peticiones. El token caduca a las 2 horas.

## Tests

### Backend

Desde `backend/`:

```bash
mvn test
```

Los tests de integración usan la base de datos real, así que **necesitan el contenedor de Docker arrancado** (`docker compose up -d`). Son transaccionales: no dejan datos en la base de datos.

### Frontend

Desde `frontend/` (tras `npm install`):

```bash
npm test
```

Se ejecutan con Vitest y React Testing Library, y **no necesitan el backend ni la base de datos**: el acceso a la API se simula. Cubren la lógica de la carta (agrupar por categoría, ordenar y buscar), la ruta protegida y el cliente de la API (tratamiento del 401).

## Estructura de carpetas

```
tpvburger/
├── backend/             API REST (Spring Boot, Maven)
│   └── src/main/java/com/tpvburger/
│       ├── domain/          modelos y reglas
│       ├── application/     casos de uso y puertos
│       └── infrastructure/  persistencia, seguridad y API REST
├── frontend/            interfaz (React, TypeScript, Vite)
├── docs/
│   ├── diagramas/       diagramas (.mmd y PNG) y wireframes
│   └── capturas/        capturas de pantalla
├── docker-compose.yml   base de datos PostgreSQL
└── README.md
```
