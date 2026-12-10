# Frontend — Sistema de Gestión de Gimnasio

Aplicación web SPA para el sistema de gestión de gimnasio desarrollado para la materia **Desarrollo de Software**. Ofrece portales dedicados por rol para **Administración (`ADMIN`)**, **Instructores (`INSTRUCTOR`)** y **Socios (`MEMBER`)**, integrados con la API REST del proyecto.

> **Documentación del proyecto**: consultar [**`docs/README.md`**](./docs/README.md) para ver la estrategia y evidencias de testing (unitarios + Playwright E2E), metodología ágil, minutas de reunión y enlaces de despliegue.
>
> **Backend y documentación de la API**: este frontend consume la API del repositorio [**`Back-TP-DSW`**](https://github.com/AlejoMistra/Back-TP-DSW) (ver documentación completa en [`Back-TP-DSW/docs/README.md`](https://github.com/AlejoMistra/Back-TP-DSW/blob/main/docs/README.md) y referencia de endpoints en [`docs/API.md`](https://github.com/AlejoMistra/Back-TP-DSW/blob/main/docs/API.md)).

---

## Stack tecnológico

- **Framework y lenguaje**: React 19, TypeScript
- **Bundler y dev server**: Vite 8
- **Estilos y UI**: Tailwind CSS v4, shadcn/ui (Radix UI, Base UI, Lucide Icons, Sonner), modo claro/oscuro (`next-themes`)
- **Ruteo**: React Router v7 (`react-router-dom`)
- **Formularios, validación y tablas**: React Hook Form, Zod (`@hookform/resolvers`), TanStack Table
- **Comunicación HTTP**: Axios (interceptor automático de JWT y normalización de errores)
- **Testing y calidad**: Vitest, Testing Library, Playwright (E2E), ESLint

---

## Instalación y ejecución local

Esta guía permite instalar y ejecutar el proyecto desde cero sin conocimientos previos de su implementación interna.

> **Nota importante sobre la estructura**: el código fuente y `package.json` del frontend se encuentran dentro de la carpeta **`gym-frontend/`**. Todos los comandos `pnpm` deben ejecutarse dentro de ese directorio.

### 1. Requisitos previos

- **Node.js `>= 20.0.0`** ([descargar Node.js](https://nodejs.org/))
- **pnpm** (gestor de paquetes recomendado; también puede utilizarse `npm`). Si no está instalado:
  ```bash
  corepack enable
  # o alternativamente:
  npm install -g pnpm
  ```
- **Backend disponible**: ya sea corriendo localmente en `http://localhost:3000` (ver [guía de instalación de `Back-TP-DSW`](https://github.com/AlejoMistra/Back-TP-DSW#instalaci%C3%B3n-y-ejecuci%C3%B3n-local)) o apuntando a una instancia desplegada.

### 2. Clonar el repositorio e instalar dependencias

```bash
git clone https://github.com/AlejoMistra/Front-TP-DSW.git
cd Front-TP-DSW/gym-frontend
pnpm install
```

### 3. Configurar variables de entorno

Copiar la plantilla dentro de `gym-frontend/`:

```bash
cp .env.example .env
```

Editar `gym-frontend/.env` eligiendo el backend al que se conectará el proxy de desarrollo de Vite (`/api` → `VITE_BACKEND_TARGET`):

```env
# Mantiene las rutas relativas /api para usar el proxy de Vite en desarrollo
VITE_API_BASE_URL=/

# Opción 1: Backend corriendo en local (http://localhost:3000)
VITE_BACKEND_TARGET=http://localhost:3000

# Opción 2: Backend desplegado (comentar Opción 1 y descomentar esta línea)
# VITE_BACKEND_TARGET=https://back-tp-dsw-whzb.onrender.com
```

> Si se ejecuta en producción o sin el proxy de Vite, configurar `VITE_API_BASE_URL` directamente con la URL pública del backend (sin barra final, por ejemplo `https://back-tp-dsw-whzb.onrender.com`).

### 4. Ejecutar la aplicación

**Modo desarrollo** (hot reload con Vite):

```bash
pnpm dev
```

La aplicación quedará disponible en **`http://localhost:5173`**.

**Modo producción** (verificación de tipos, build optimizado y previsualización local):

```bash
pnpm build
pnpm preview
```

### 5. Verificar la instalación

1. Abrir **`http://localhost:5173`** en el navegador.
2. Iniciar sesión con cualquiera de las credenciales creadas por el seeder del backend (`pnpm db:seed` en `Back-TP-DSW`):

| Rol | Email | Contraseña |
| --- | --- | --- |
| `ADMIN` | `admin@gym.com` | `admin1234` |
| `INSTRUCTOR` | `gabrielmartinez@gmail.com` | `instructor1234` |
| `MEMBER` | `juan.perez@example.com` | `member1234` |

---

## Scripts disponibles (`gym-frontend/package.json`)

Todos los comandos se ejecutan desde `gym-frontend/`:

| Script | Descripción |
| --- | --- |
| `pnpm dev` | Inicia el servidor de desarrollo Vite en `http://localhost:5173` con proxy a `/api`. |
| `pnpm build` | Verifica tipos TypeScript (`tsc -b`) y genera el build de producción en `dist/`. |
| `pnpm preview` | Sirve localmente el build de producción generado en `dist/`. |
| `pnpm lint` | Ejecuta ESLint sobre todo el proyecto. |
| `pnpm test` | Ejecuta todos los tests unitarios una vez con Vitest. |
| `pnpm test:unit` | Ejecuta los tests unitarios ubicados en `src/`. |
| `pnpm test:watch` | Ejecuta Vitest en modo interactivo/watch. |
| `pnpm test:e2e` | Ejecuta las pruebas end-to-end con Playwright (levanta `pnpm dev` automáticamente). |
| `pnpm test:e2e:ui` | Abre la interfaz interactiva de Playwright para depurar pruebas E2E. |

> Para ejecutar `pnpm test:e2e` por primera vez, instalar el navegador Chromium de Playwright:
> ```bash
> pnpm exec playwright install chromium
> ```

---

## Arquitectura y estructura del proyecto

El proyecto adopta una **Feature-Driven Architecture**, organizando el dominio de negocio en módulos autocontenidos (`src/features/*`) y centralizando los recursos reutilizables en `src/shared/`:

```text
Front-TP-DSW/
├── docs/
│   └── README.md               # Documentación de testing, metodología, minutas y deploy
├── README.md
└── gym-frontend/
    ├── e2e/                    # Pruebas end-to-end (Playwright)
    ├── public/                 # Archivos estáticos públicos
    ├── src/
    │   ├── app/                # Configuración raíz, providers, router y estilos globales
    │   ├── assets/             # Recursos estáticos locales (imágenes, íconos)
    │   ├── config/             # Configuración de navegación y constantes
    │   ├── features/           # Módulos por dominio funcional
    │   │   ├── auth/           # Login, activación de cuenta y control de sesión
    │   │   ├── ClassSession/   # Sesiones y reservas de clases
    │   │   ├── classSchedule/  # Tipos y horarios de clases
    │   │   ├── exercises/      # Catálogo de ejercicios
    │   │   ├── instructors/    # Gestión de instructores
    │   │   ├── members/        # Administración y perfil de socios
    │   │   ├── memberships/    # Membresías y avisos de vencimiento
    │   │   ├── membershipPlans/# Planes y tarifas
    │   │   ├── payments/       # Pagos y renovación con Mercado Pago
    │   │   └── routines/       # Creación y consulta de rutinas
    │   ├── layouts/            # Layouts por rol (RoleLayout, Sidebar)
    │   ├── pages/              # Vistas agrupadas por rol (admin, instructor, member, auth, public)
    │   └── shared/             # Cliente Axios (apiClient), componentes shadcn/ui, hooks y utilidades
    ├── .env.example            # Plantilla de variables de entorno
    ├── components.json         # Configuración de shadcn/ui
    ├── package.json            # Dependencias y scripts
    ├── playwright.config.ts    # Configuración de tests E2E
    ├── vercel.json             # Rewrites SPA para Vercel
    ├── vite.config.ts          # Configuración de Vite y proxy /api
    └── vitest.config.ts        # Configuración de tests unitarios
```

**Convención interna de cada módulo (`src/features/*`)**:

- `api/`: servicios de comunicación con los endpoints del backend.
- `components/`: componentes de interfaz específicos (formularios, tablas, diálogos).
- `hooks/`: custom hooks de estado y lógica de negocio.
- `models/`: tipos e interfaces TypeScript del módulo.

---

## Despliegue en producción (Vercel)

- **URL de producción**: [https://tp-dsw-front.vercel.app](https://tp-dsw-front.vercel.app)

El frontend está preparado para desplegarse directamente en [Vercel](https://vercel.com):

1. Importar el repositorio `Front-TP-DSW` en Vercel.
2. Configurar los parámetros del proyecto:
   - **Root Directory**: `gym-frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `pnpm build` *(detectado automáticamente)*
   - **Output Directory**: `dist`
3. Configurar la variable de entorno de producción:
   - `VITE_API_BASE_URL`: URL pública del backend desplegado (ej. `https://back-tp-dsw-whzb.onrender.com`).
4. Las rutas cliente de React Router están configuradas mediante reescritura a `/index.html` en `gym-frontend/vercel.json`.
