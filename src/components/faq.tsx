import { Plus } from "lucide-react";
export const faqs: [string, string][] = [
  ["¿Es solo para streamers de Kick?", "Por ahora nos enfocamos en ellos. Si también transmitís en otra red, podés sumarla a tu perfil. Regaloot es independiente: no pertenece a Kick ni está afiliado."],
  ["¿El fan puede averiguar dónde retira el creador?", "No. Ve el estado general y la fecha, sin mapa, sucursal ni código. Además, el envío tiene una tarifa única: el precio tampoco da pistas de la zona."],
  ["¿Regaloot le pide el domicilio al creador?", "No, en ningún paso. El creador elige un punto de retiro de una lista y puede cambiarlo para los próximos pedidos."],
  ["¿Cuánto cuesta para el creador?", "Nada. Regaloot se financia con una comisión comercial por venta, un cargo de servicio que paga el comprador y campañas de marcas."],
  ["¿Necesito una cuenta para regalar?", "No. Comprás como invitado y seguís el pedido desde un enlace privado."],
  ["¿Qué pasa si el producto llega dañado?", "El creador abre un reclamo desde su panel, con fotos si quiere. El paquete vuelve al comercio y se hace el cambio o se le reembolsa al comprador."],
  ["¿Se puede cancelar un regalo?", "Sí, desde el seguimiento, mientras el comercio no lo haya despachado."],
  ["¿Los pagos de esta versión son reales?", "No. Esta es una demostración: no se procesa dinero, no se piden datos de tarjeta y no se envía ningún producto."],
];
export const Faq = ({ list = faqs }: { list?: [string, string][] }) => <div className="divide-y border-y">{list.map(([q, a]) => <details key={q} className="group"><summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<Plus className="shrink-0 transition group-open:rotate-45" /></summary><p className="max-w-2xl pb-6 text-muted">{a}</p></details>)}</div>;
