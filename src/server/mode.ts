import "server-only";
import { redirect } from "next/navigation";
/** DEMO_MODE=false es la versión real: base propia y vacía, sin compras simuladas ni cuentas de ejemplo. */
export const demoMode = process.env.DEMO_MODE !== "false";
/** Páginas del panel que dependen de compras: en la versión real todavía no existen. */
export const demoOnly = (to = "/panel") => { if (!demoMode) redirect(to); };
