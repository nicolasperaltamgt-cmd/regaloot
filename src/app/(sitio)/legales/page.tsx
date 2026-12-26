import type { Metadata } from "next";
import { demoMode } from "@/server/mode";
import { RealLegal } from "@/real/pages";
export const metadata: Metadata = { title: "Términos y privacidad" };
const S: [string, string[]][] = [
  ["Qué es esta versión", ["Es una demostración. No hay compras, cobros, envíos ni contratos reales. Creadores, comercios, marcas, puntos de retiro y métricas son ficticios."]],
  ["Qué datos usamos", ["Del comprador: nombre, email, mensaje y si quiere mostrarse. Del creador: email, perfil público, lista y punto de retiro elegido.", "No pedimos domicilio, teléfono, documento ni datos de tarjeta. No uses datos personales reales en la demo."]],
  ["Quién ve cada dato", ["El comprador ve el estado general de su pedido. El comercio ve el producto y un código. El creador ve su punto y el código de retiro.", "Si administración necesita consultar un punto de retiro, tiene que escribir el motivo y el acceso queda registrado."]],
  ["Mensajes y conducta", ["Los mensajes con insultos, enlaces o pedidos de datos privados quedan ocultos hasta que el creador los revise.", "Regaloot no organiza encuentros entre fans y creadores."]],
  ["Cookies", ["Usamos una cookie para tu sesión y otra para recordar el modo claro u oscuro. No hay cookies publicitarias ni de seguimiento."]],
  ["Antes del lanzamiento", ["Los términos definitivos necesitan la revisión de un abogado: defensa del consumidor, derecho de arrepentimiento, protección de datos personales, publicidad e impuestos."]],
];
export default function P() { if (!demoMode) return <RealLegal />; return <article className="wrap max-w-[820px] pb-24 pt-10"><h1 className="h1">Términos y privacidad</h1><p className="mt-5 rounded-2xl bg-warn-bg p-4 text-warn">Borrador informativo de la demostración. No es un documento legal definitivo.</p>{S.map(([t, p]) => <section key={t} className="mt-11"><h2 className="h3">{t}</h2>{p.map((x) => <p key={x} className="mt-3 text-lg text-muted">{x}</p>)}</section>)}</article>; }
