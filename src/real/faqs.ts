const closedFaqs: [string, string][] = [["¿Ya puedo comprar un regalo?", "Todavía no. Hoy podés pedir qué te gustaría regalarle a tu streamer. Te avisamos en esta página cuando se abran las compras."]];
const sellFaqs: [string, string][] = [
  ["¿Cómo regalo algo?", "Entrá al perfil del streamer. Los productos con precio se pueden regalar: tocás «Regalar» y pagás con Mercado Pago. El comercio lo envía a una sucursal y nadie ve cuál."],
  ["¿Y si me arrepiento?", "Abrí el enlace de seguimiento de tu regalo y pedí la devolución. Si todavía no se preparó el producto, se devuelve el total en el momento."],
  ["¿Ven los datos de mi tarjeta?", "No. Los cargás en la página de Mercado Pago. Regaloot no los ve ni los guarda."],
];
/** Preguntas de la versión real. Solo lo que ya funciona o lo que falta, dicho como es. */
export const realFaqs = (sells: boolean): [string, string][] => [
  ...(sells ? sellFaqs : closedFaqs),
  ["¿Dónde busco el producto?", "En «Pedir». Escribís cualquier producto, marca o modelo. Si no sabés el nombre exacto, hay un botón que lo busca en Mercado Libre."],
  ["¿Y si mi streamer no está?", "Pedilo igual, con el usuario de su canal. Después le mandás el enlace para que se sume y encuentre tu pedido."],
  ["¿Le piden la dirección al streamer?", "No. Elige una sucursal de correo donde retirar, que solo ve quien manda el paquete, y cada consulta queda registrada."],
  ["¿Cómo saben que el canal es suyo?", "Al crear la cuenta recibe un código para poner unos días en la biografía de su canal. Lo revisamos a mano. Hasta entonces, el perfil dice «Canal sin verificar»."],
  ["¿Cuánto cuesta?", "Pedir y crear un perfil es gratis."],
  ["¿Regaloot es de Kick?", "No. Es independiente y no está afiliado a Kick ni a ninguna otra plataforma."],
];
