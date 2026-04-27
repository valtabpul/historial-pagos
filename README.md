# Historial de Pagos

Aplicacion web con Next.js + Prisma + PostgreSQL (Supabase) para gestionar reservas y pagos con dos roles:

1. USER: crea reservas, ve historial y descarga comprobantes.
2. ADMIN: registra pagos y confirma reservas.

## Stack

1. Next.js (App Router)
2. TypeScript
3. Prisma ORM
4. PostgreSQL (Supabase)
5. JWT en cookies httpOnly

## Estructura principal

1. `src/app/api/(auth)`
	Login, register, refresh y logout.
2. `src/app/api/reservas/route.ts`
	Crea reservas del usuario autenticado.
3. `src/app/api/user/history/route.ts`
	Devuelve historial de reservas/pagos del usuario.
4. `src/app/api/admin/payments/route.ts`
	Registro de pago por admin usando email del usuario.
5. `src/middleware.ts`
	Control de acceso por rol y rutas protegidas.
6. `src/app/dashboard/page.tsx`
	Vista USER: formulario de reserva + historial.
7. `src/app/admin/payments/page.tsx`
	Vista ADMIN: formulario para crear pagos.

## Modelo de datos (resumen)

1. `User`: cuenta del sistema con `role`.
2. `Reserva`: reserva del usuario (`PENDIENTE`, `CONFIRMADA`, `CANCELADA`).
3. `Pago`: pago asociado 1:1 a una reserva.

Schema completo en `prisma/schema.prisma`.

## Variables de entorno

Crea/edita `.env` con:

```env
DATABASE_URL="postgresql://..."
ACCESS_SECRET="tu_access_secret"
REFRESH_SECRET="tu_refresh_secret"
```

## Instalacion y ejecucion

1. Instalar dependencias:

```bash
npm install
```

`node_modules` no se sube al repositorio; se crea automaticamente cuando ejecutas `npm install`.

2. Generar cliente de Prisma:

```bash
npx prisma generate
```

3. Ejecutar migraciones:

```bash
npx prisma migrate dev --name init
```

4. Levantar proyecto:

```bash
npm run dev
```

5. Abrir en navegador:

`http://localhost:3000`

## Flujo funcional

1. Register crea usuario con password hasheado.
2. Login valida credenciales y guarda `accessToken` + `refreshToken` en cookies.
3. Middleware valida token y redirige por rol:
	- ADMIN -> `/admin/payments`
	- USER -> `/dashboard`
4. USER crea reserva desde dashboard (API `/api/reservas`).
5. ADMIN registra pago por email del usuario (`/api/admin/payments`).
6. El sistema vincula pago a la primera reserva sin pago del usuario y confirma la reserva.
7. USER ve su historial actualizado y puede descargar comprobante.

## Endpoints principales

1. `POST /api/register`
	Body: `{ email, password, name? }`

2. `POST /api/login`
	Body: `{ email, password }`

3. `POST /api/reservas`
	Body: `{ fecha, montoTotal }`
	Usa el `userId` desde cookie JWT.

4. `GET /api/user/history`
	Retorna reservas + pago del usuario autenticado.

5. `POST /api/admin/payments`
	Body: `{ email, amount, idTransaccion, statusPago }`

## Comandos utiles

```bash
# Ver estado de migraciones
npx prisma migrate status

# Abrir Prisma Studio
npx prisma studio

# Lint
npm run lint
```

## Problemas comunes

1. `401` en login o APIs:
	Revisar `ACCESS_SECRET` y `REFRESH_SECRET`.

2. Error de Prisma:
	Ejecutar `npx prisma generate` y luego `npx prisma migrate dev`.

3. No aparecen datos en dashboard:
	Verificar que exista cookie `accessToken` despues del login.

## Estado actual del proyecto

1. Autenticacion funcional con JWT en cookies.
2. Roles USER/ADMIN funcionando por middleware.
3. Creacion de reservas desde dashboard.
4. Registro de pagos por admin usando email.
5. Historial y comprobantes disponibles para usuario.
