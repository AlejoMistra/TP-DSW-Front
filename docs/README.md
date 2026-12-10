# Documentación — Frontend (`Front-TP-DSW`)

Documentación técnica, de testing, despliegue y seguimiento del frontend del **Sistema de Gestión de Gimnasio (MyGymManager)** para la materia **Desarrollo de Software (DSW)**.

---

## Enlaces principales del proyecto

- **Propuesta oficial y modelo de datos**: [`AlejoMistra/TP-DSW/proposal.md`](https://github.com/AlejoMistra/TP-DSW/blob/master/proposal.md)
- **Minutas de reunión**: [`AlejoMistra/TP-DSW/minutas_reunion.md`](https://github.com/AlejoMistra/TP-DSW/blob/master/minutas_reunion.md)
- **Documentación del Backend**: [`AlejoMistra/Back-TP-DSW/docs/README.md`](https://github.com/AlejoMistra/Back-TP-DSW/blob/main/docs/README.md) · [`docs/API.md`](https://github.com/AlejoMistra/Back-TP-DSW/blob/main/docs/API.md) · [`docs/TESTING.md`](https://github.com/AlejoMistra/Back-TP-DSW/blob/main/docs/TESTING.md)

---

## Despliegue en producción

| Servicio | Plataforma | Detalle |
| --- | --- | --- |
| **Frontend (SPA)** | Vercel | [https://tp-dsw-front.vercel.app](https://tp-dsw-front.vercel.app) (rewrites SPA en `gym-frontend/vercel.json`) |
| **Backend (API REST)** | Render + TiDB Cloud | [https://back-tp-dsw-whzb.onrender.com](https://back-tp-dsw-whzb.onrender.com) (`GET /health`) |

---

## Metodología ágil y seguimiento

El equipo gestionó el desarrollo de manera iterativa mediante:

- **GitHub Projects e Issues**: planificación de tareas, priorización y seguimiento en [`Front-TP-DSW/issues`](https://github.com/AlejoMistra/Front-TP-DSW/issues) y [`Back-TP-DSW/issues`](https://github.com/AlejoMistra/Back-TP-DSW/issues).
- **Pull Requests**: integración de ramas `feature/<issue>` y `fix/<issue>` con revisión de pares en [`Front-TP-DSW/pulls`](https://github.com/AlejoMistra/Front-TP-DSW/pulls) y [`Back-TP-DSW/pulls`](https://github.com/AlejoMistra/Back-TP-DSW/pulls).
- **Minutas de reunión**: registro de acuerdos técnicos y avances en [`TP-DSW/minutas_reunion.md`](https://github.com/AlejoMistra/TP-DSW/blob/master/minutas_reunion.md).

---

## Estrategia de Testing y Evidencia

El frontend cuenta con pruebas **unitarias / de componentes** (Vitest + Testing Library) y pruebas **End-to-End** (Playwright). Todos los comandos se ejecutan desde `gym-frontend/`.

### 1. Pruebas unitarias y de componentes (Vitest + Testing Library)

| Archivo | Alcance | Casos |
| --- | --- | ---: |
| `src/features/ClassSession/hooks/useMemberClasses.test.ts` | Carga de sesiones, reserva, cancelación y manejo de estados del hook | 10 |
| `src/features/ClassSession/components/ClassSessionCard.test.tsx` | Renderizado de cupos, estados de reserva y acciones de usuario | 10 |
| `src/features/ClassSession/components/ClassDateSelector.test.tsx` | Navegación de fechas, tira semanal y selección desde calendario | 4 |
| **Total unitarios Frontend** | **3 archivos** | **24** |

#### Comandos

```bash
cd gym-frontend
pnpm test          # Ejecuta todos los tests unitarios una vez
pnpm test:unit     # Ejecuta los tests unitarios en src/
pnpm test:watch    # Modo interactivo / watch
```

#### Evidencia de ejecución (`pnpm test`)

```text
$ vitest run

 RUN  v5.0.3 /Front-TP-DSW/gym-frontend

 ✓ src/features/ClassSession/hooks/useMemberClasses.test.ts (10 tests) 76ms
 ✓ src/features/ClassSession/components/ClassSessionCard.test.tsx (10 tests)
 ✓ src/features/ClassSession/components/ClassDateSelector.test.tsx (4 tests) 3093ms

 Test Files  3 passed (3)
      Tests  24 passed (24)
```

### 2. Pruebas End-to-End (Playwright)

- **Archivo**: `gym-frontend/e2e/membership-plans.spec.ts`
- **Flujo cubierto**:
  1. Inicio de sesión real como `ADMIN` (`admin@gym.com` / `admin1234`) y verificación de redirección a `/administrativo/menu`.
  2. Navegación a `/administrativo/planes`.
  3. Alta de un nuevo plan de membresía (`Plan E2E`) mediante el formulario modal.
  4. Recarga completa de la página para verificar persistencia real en la base de datos MySQL.
  5. Eliminación del plan creado para dejar la base limpia.

#### Comandos

```bash
cd gym-frontend
pnpm exec playwright install chromium   # Solo la primera vez
pnpm test:e2e                           # Ejecuta los tests E2E (requiere backend activo)
pnpm test:e2e:ui                        # Interfaz interactiva de Playwright
```

---

## Resumen global de pruebas del sistema

- **Backend (`Back-TP-DSW`)**: **22 archivos · 207 tests pasados** (153 unitarios + 54 integración con Supertest). Ver [`Back-TP-DSW/docs/TESTING.md`](https://github.com/AlejoMistra/Back-TP-DSW/blob/main/docs/TESTING.md).
- **Frontend (`Front-TP-DSW`)**: **3 archivos · 24 tests unitarios pasados** + **1 suite E2E con Playwright**.
