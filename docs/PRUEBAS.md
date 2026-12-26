# Resultados de las pruebas

26 de diciembre de 2026, sobre la versión de producción (`npm run build`).

| Prueba | Resultado |
|---|---|
| Reglas del negocio (`npm test`) | 29 de 29 |
| Recorridos en navegador (`npm run test:e2e`) | 18 de 18 |
| Versión real, con archivo y con base imitada | 6 de 6 en cada una |

**Recorridos cubiertos:** compra completa hasta el retiro, pago rechazado, cancelación, regalo anónimo, consejo de la mascota, cambio de punto, permisos por rol, privacidad de páginas y APIs, campaña de un sponsor que termina en venta, contacto de una marca, simulador, auditoría, las dos presentaciones y uso sin internet.

**Pagos de la versión real**, contra un Mercado Pago imitado: aprobado, rechazado, aviso falso, repetido, doble, tarde, monto y moneda incorrectos, servicio caído, devolución y contracargo.

**Accesibilidad:** 19 pantallas en celular, en modo claro y oscuro, sin fallas automáticas WCAG A/AA ni desbordes. Cada recorrido falla si la página muestra un error en la consola.

**Sin probar:** un cobro con Mercado Pago real, iPhone y Android físicos, OBS real, lectores de pantalla, carga con muchos usuarios.
