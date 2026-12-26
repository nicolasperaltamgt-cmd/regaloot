import { demoOnly } from "@/server/mode";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Title } from "@/components/chrome";
export default function P() { demoOnly(); return <><Title>Más opciones</Title><nav aria-label="Más secciones" className="divide-y border-y">{[["mensajes", "Mensajes"], ["devoluciones", "Devoluciones"], ["alertas", "Alertas para OBS"], ["campanas", "Campañas"], ["perfil", "Perfil y privacidad"]].map(([h, t]) => <Link key={h} href={`/panel/${h}`} className="flex min-h-16 items-center justify-between text-lg font-semibold">{t}<ChevronRight className="text-muted" /></Link>)}</nav></>; }
