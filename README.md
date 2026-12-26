# Regaloot

**Compartí tu contenido, no tu dirección.** Los fans compran regalos reales para streamers, que los retiran en un punto seguro sin revelar dónde viven. La primera comunidad es la de Kick. Regaloot es independiente: no está afiliado a Kick.

> Es una demo. No cobra, no envía y no usa datos de personas reales. Los creadores, comercios, marcas y métricas son ficticios.

## Abrirla
Necesitás Node.js 20.9 o superior.

```powershell
npm install
```
```powershell
npm run dev
```
Entrá a http://localhost:3210. 

- **Para sponsors:** http://localhost:3210/presentacion?para=sponsors
- **Recorrido completo:** http://localhost:3210/presentacion
- **Para mandar a marcas:** en `entrega/`, el video horizontal y el vertical, el PDF, el mail y los mensajes
- **Para compartir con otra IA:** `entrega/regaloot-para-otras-ia.pdf`

## Cuentas de demostración
En `/ingresar` se entra con un toque, sin contraseña.

| Cuenta | Para ver |
|---|---|
| Creador (Luna Vera) | Regalos, lista, punto de retiro, alertas para OBS, devoluciones |
| Comercio (Tienda Respawn) | Pedidos, productos, devoluciones |
| Sponsor (Brío) | Resultados y campañas |
| Administración | Simulador económico, moderación, reclamos, auditoría, reinicio de la demo |

## Pruebas
```powershell
npm test
```
```powershell
npm run test:e2e
```
La segunda usa el Chrome instalado y una base aparte. Resultados: [docs/PRUEBAS.md](docs/PRUEBAS.md).

## Qué está simulado en la demo
Pagos y Mercado Pago, reembolsos, envíos y estados, mapa y puntos de retiro, códigos, facturación, impresiones y alcance de campañas, y las cuentas sociales. Los avisos aparecen solo dentro de la app. Los consejos de la mascota salen de reglas propias, no de una IA.

## Publicarla
1. **Como demo:** en un servidor Node con disco persistente. Copiá `.env.example` a `.env`, generá `SESSION_SECRET`, poné `COOKIE_SECURE=true` y tu dirección en `NEXT_PUBLIC_SITE_URL`. Después `npm run build` y `npm start`.
2. **En hosting serverless** (Vercel, Netlify): el archivo de datos no persiste ahí. Primero hay que pasar a Supabase ([docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)).
3. **Con usuarios reales:** la versión real, con `render.yaml` y Supabase. Ver «Versión real».

## Antes de lanzar
1. Consultar a Kick por el uso de su nombre y de su verde.
2. Reemplazar las fotos de productos donde se ven marcas de terceros por fotos propias o con licencia.
3. Revisión legal: términos, privacidad, defensa del consumidor, impuestos y menores de edad. Los textos de `/legales` son un borrador.
4. Validar márgenes reales con comercios, logística y medio de pago.
5. Verificar el email de las cuentas y definir copias de seguridad.
6. Hacer un pago de prueba y uno real chico con la cuenta de Mercado Pago, y devolverlos.
7. Auditoría de seguridad y piloto cerrado con pocos streamers.

## Cambiar la marca
Colores en `src/app/globals.css`; nombre, eslogan y etiqueta «Beta» en `src/config/brand.ts`; logo en `src/config/logo-art.ts` (después `npm run logo`). El logo original está en `public/marca/logo-original.png`.

## Versión real
`npm run real` la abre en http://localhost:3220. Arranca vacía, guarda en `.data/real.json` y no simula compras. Los pagos se prenden solo si existe `MP_ACCESS_TOKEN` (Access Token de Mercado Pago). La primera vez crea `.env.real` con la cuenta de administración. Pruebas: `npm run build` y `npm run test:real`. La demo sigue igual con `npm run dev`.
