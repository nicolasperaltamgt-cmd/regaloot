# Arquitectura

| Capa | Dónde | Qué hace |
|---|---|---|
| Dominio | `src/domain` | Reglas puras: estados, reparto del dinero, moderación, consejos de la mascota y qué ve cada rol |
| Servidor | `src/server` | Sesiones, permisos, datos y acciones |
| Pantallas | `src/app`, `src/components` | Next.js (App Router), Tailwind y Motion |
| Marca | `src/config`, `src/app/globals.css` | Nombre, eslogan, logo y colores en un solo lugar |

## Privacidad
- Ningún formulario pide el domicilio del creador.
- Las páginas y APIs reciben solo los campos permitidos por `src/domain/views.ts`. El punto y el código no salen del servidor hacia compradores ni comercios.
- El código de retiro se crea al llegar al punto, se muestra solo al creador y se borra al retirar.
- El equipo solo puede consultar un punto dejando un motivo, que queda en la auditoría.
- No se guardan datos sensibles en `localStorage`, y la app instalada nunca guarda páginas, solo archivos públicos.

## Seguridad
Toda acción que cambia datos pasa por `run()` (`src/server/actions.ts`): límite de solicitudes, sesión, rol, validación con Zod y transacción. La sesión es una cookie firmada `httpOnly`. El límite de solicitudes vive en memoria: con varios servidores hace falta uno compartido.

## Dinero
`split()` en `src/domain/finance.ts` calcula el reparto. Una compra con margen negativo se bloquea salvo autorización del administrador. Todos los porcentajes son supuestos.

## La mascota que aconseja
`src/domain/advice.ts` elige entre los regalos disponibles según presupuesto, estilo, notas y destacados del creador. **Son reglas propias, no una IA generativa.** El patrocinio se informa y no mejora la posición. Para conectar una IA, se reemplaza la llamada en `src/server/advice.ts` y se mantienen los mismos datos públicos de entrada.

## Base online
La demo guarda en `.data/demo.json`. La versión real guarda en `.data/real.json` o, si están `SUPABASE_URL` y `SUPABASE_SECRET_KEY`, en Supabase con `supabase/regaloot.sql` (`src/server/cloud.ts`). Cada servidor tiene una copia y pide solo los cambios; si dos guardan a la vez, uno reintenta. El navegador nunca habla con la base. `schema.sql` es el borrador viejo, para cuando haya compras.

Para publicar hacen falta estas variables en el alojamiento: `DEMO_MODE=false`, `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `COOKIE_SECURE=true` y `NEXT_PUBLIC_SITE_URL`. Nunca subir `.env.real` ni `.data`.
