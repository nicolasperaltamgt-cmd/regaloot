import Link from "next/link";
import { Mascot } from "@/components/mascot";
export default function N() { return <main id="contenido" className="wrap grid min-h-dvh content-center justify-items-start gap-5"><Mascot size={230} /><h1 className="h1">Acá no hay nada para abrir</h1><p className="text-lg text-muted">El enlace cambió o el perfil ya no está publicado.</p><Link href="/explorar" className="btn btn-main">Explorar creadores</Link></main>; }
