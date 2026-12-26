import type { Metadata } from "next";
export const metadata: Metadata = { title: "Sin conexión" };
export default function P() { return <main id="contenido" className="wrap grid min-h-dvh content-center justify-items-start gap-5"><h1 className="h2">No hay conexión</h1><p className="text-lg text-muted">Revisá tu internet y volvé a intentar. Tus pedidos siguen su curso.</p><a href="/" className="btn btn-main">Reintentar</a></main>; }
