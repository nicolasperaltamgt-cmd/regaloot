# LAUNCH_READINESS: Regaloot

Fecha: 26/12/2026. Rama: `lanzamiento-comercial`. **No está publicada: `main` y regaloot.com siguen iguales.**

**Veredicto: NO listo para cobrar dinero real.** Listo para seguir en registro anticipado. La beta con cuentas de prueba depende de crear la aplicación de Mercado Pago.

## 1. Estado de cada tarea

| Tarea | Estado | Evidencia |
|---|---|---|
| Tres etapas y candado de cobro | Completada | `src/domain/launch.ts`, `/admin/lanzamiento`, `tests/partners.test.ts` |
| Alta de comercios con aprobación manual y CUIT validado | Completada | `/comercios`, `/admin/comercios`, `tests/real` |
| Catálogo, precio, stock y costo de envío | Completada | `/catalogo`, `/comercio/productos`, `tests/real` |
| Lista del streamer con productos de comercios | Completada | `tests/real` |
| Vincular Mercado Pago (OAuth con PKCE, claves cifradas) | Completada en código, **no probada contra Mercado Pago** | `src/server/mp-auth.ts` |
| Split 1:1 (`marketplace_fee`) | Completada en código, **no probada contra Mercado Pago** | `src/server/pay.ts`, `tests/real` |
| Avisos: firma, repetidos y pago siempre consultado | Completada en código, misma salvedad | `src/app/api/pagos/mercadopago/route.ts`, `tests/partners.test.ts` |
| Pagos rechazados, dobles, tarde o de otro monto | Completada | `tests/gifts.test.ts`, `tests/real` |
| Reembolsos y contracargos | Completada en código | `tests/gifts.test.ts`, `tests/real` |
| Botón de arrepentimiento sin cuenta, con código de trámite | Completada, visible cuando hay cobro | `/arrepentimiento`, `tests/partners.test.ts` |
| Entrega privada y registro de cada consulta | Completada | `deliveryData` en `src/server/actions.ts`, `tests/real` |
| Descargar mis datos y borrar cuenta (streamer) | Completada | `/api/mis-datos` (sin prueba automática), `tests/real` (borrado) |
| Límite de ingresos por IP y por email, HSTS | Completada | `src/server/actions.ts`, `next.config.ts` |
| Celular y accesibilidad de las páginas nuevas | Completada | `tests/real`, 390 px y axe WCAG 2 A/AA |
| Textos legales, kit de comercios y de streamers | Borradores | Carpeta `entrega/`, que no se sube al repositorio |
| Notificaciones por email y verificación de email | Pendiente | Hoy los avisos salen solo en el panel; necesita un proveedor |
| Portal de sponsors con campañas y métricas | Pendiente | Hoy hay solicitudes en `/marcas`; sin ventas no hay métricas reales que mostrar |
| Reclamos con fotos y mensajes en la versión real | Pendiente | Hoy: pedido de devolución y gestión del equipo |
| Métricas de conversión y rentabilidad consolidada | Pendiente | Hoy: comisión por operación en `/admin/regalos` |
| Cierre de cuenta de comercio desde el panel | Pendiente | Hoy, por pedido |
| Segundo factor para administración | Pendiente | |
| Prueba de carga | Pendiente | |
| Cobrar dinero real | **Bloqueada** | Ver sección 4 |

## 2. Pruebas ejecutadas

| Prueba | Resultado |
|---|---|
| Tipos (`npm run typecheck`) | Correcto |
| Unitarias e integración (`npm test`) | 38 de 38 |
| Navegador, versión real (`npm run test:real`) | 7 de 7 |
| Navegador, demo (`playwright test`) | 18 de 18 |
| Navegador con base online imitada (`npm run test:nube`) | 7 de 7 |
| `npm audit` | 0 vulnerabilidades conocidas |

**Límites de estas pruebas**
- Mercado Pago es un servidor imitado (`tests/mp.mjs`). Todavía no se hizo ninguna operación en el sandbox oficial.
- La compilación se verificó con `next build --webpack` y tipografías de reemplazo, porque el entorno de prueba no llega a Google Fonts. Falta confirmar `npm run build` tal como lo corre Render.
- Las fotos de Unsplash no cargaron en el entorno de prueba.

## 3. Qué funciona en cada etapa

| Etapa | Configuración | Qué permite |
|---|---|---|
| Registro anticipado | `LAUNCH_STAGE=early_access` (también si falta) | Perfiles, listas, pedidos y alta de comercios. Sin cobros |
| Beta privada | `private_beta` y `MP_TEST_MODE=true` | Compras solo con cuentas de prueba |
| Producción | `production` | Cobro real solo si se cumplen los 13 requisitos y está la aprobación final. Solo productos de comercios |

La etapa se cambia en Render. Los requisitos y la aprobación, en `/admin/lanzamiento`. Si falta uno, el cobro se apaga.

## 4. Bloqueos externos: qué tenés que hacer vos

1. **Contador:** inscripción en ARCA, Ingresos Brutos y factura de comisiones. Cobrar solo la comisión también es una actividad.
2. **Abogado:** revisar `entrega/Borradores legales.md` y la inscripción de la base ante la AAIP.
3. **Mercado Pago:** crear la aplicación con el modelo marketplace a nombre de quien vaya a facturar. Redirect URL: `https://regaloot.com/api/pagos/mercadopago/callback`. Activar PKCE. Webhook de pagos: `https://regaloot.com/api/pagos/mercadopago`.
4. **Render > Environment** (las cargás vos, nunca por chat): `MP_CLIENT_ID`, `MP_CLIENT_SECRET`, `MP_WEBHOOK_SECRET`, `MP_TOKEN_KEY`, `LAUNCH_STAGE`, `MP_TEST_MODE`.
5. **Un comercio** con acuerdo firmado y su cuenta vinculada.
6. **Copias de seguridad** de Supabase configuradas y con una restauración probada.

## 5. Mercado Pago: limitaciones

- En el Split 1:1 cada pago tiene un solo vendedor. Un carrito con varios comercios no entra: se cobra un regalo por vez.
- El costo de Mercado Pago sale de la parte del comercio.
- Confirmar en el sandbox: cómo se devuelve la comisión en un reembolso, qué clave firma los avisos de pagos de comercios vinculados y la detección de cuentas de prueba.
- Si un comercio revoca el permiso, no se le puede reembolsar por API: tiene que hacerlo desde su cuenta.
- `MP_ACCESS_TOKEN` queda solo para pruebas. El código no lo usa para dinero real, así que no hay forma de que los fondos entren en tu cuenta personal.
- Documentación: [Split 1:1](https://www.mercadopago.com.ar/developers/es/docs/split-payments/split-1-1/prerequisites), [OAuth](https://www.mercadopago.com.ar/developers/es/docs/security/oauth/creation), [Webhooks](https://www.mercadopago.com.ar/developers/en/docs/your-integrations/notifications/webhooks).

## 6. Costos

| Concepto | Hoy |
|---|---|
| Render y Supabase | Planes gratuitos |
| Dominio | Pagado hasta el 26/12/2027 |
| Mercado Pago | Porcentaje por venta, a cargo del comercio; ver el valor en su panel |
| Contador, abogado, marca | Pedir presupuesto |

Antes de TikTok conviene evaluar los planes pagos de Render y Supabase, porque los gratuitos tienen límites de uso. No se contrató nada.

## 7. Riesgos

| Riesgo | Mitigación |
|---|---|
| Vender sin alta fiscal | El candado exige confirmarlo con respaldo escrito |
| El comercio conoce la sucursal y quién retira | Consulta registrada y uso limitado por acuerdo |
| El comercio no despacha | El equipo devuelve desde `/admin/regalos`; empezar con pocos comercios |
| Pico de visitas | Todo el estado se lee en cada pedido: hacer prueba de carga antes de difundir |
| Tope de 300 fotos en la base | Pasar las fotos a un almacenamiento de archivos antes de un catálogo grande |
| Pérdida de `MP_TOKEN_KEY` | Los comercios tendrían que volver a vincularse |

## 8. Despliegue

1. Revisar la rama y hacer una copia de la base.
2. En Render, cargar `LAUNCH_STAGE=early_access`. No cargar claves de Mercado Pago.
3. Unir la rama a `main`. **Render publica solo en ese momento.** La base no necesita cambios.
4. Revisar `/`, `/comercios`, `/catalogo` y `/admin/lanzamiento`.
5. Para volver atrás: Render > Deploys > Rollback.

El formulario de comercios pide datos fiscales: conviene unir la rama después de revisar el texto de privacidad.

## 9. Antes del TikTok

- [ ] Rama publicada y revisada en tu celular
- [ ] `npm run build` correcto en Render
- [ ] Texto de privacidad revisado
- [ ] Email de contacto que alguien lea todos los días
- [ ] Copia de seguridad probada
- [ ] Prueba de carga y plan de Render definido
- [ ] Decir en el video que las compras todavía no están abiertas, si es así
- [ ] Al menos 3 streamers verificados con su lista armada
