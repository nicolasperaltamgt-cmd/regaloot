/** Etapas de lanzamiento. Sin configurar nada, no se puede cobrar. */
export const STAGES = ["early_access", "private_beta", "production"] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_NAME: Record<Stage, string> = { early_access: "Registro anticipado", private_beta: "Beta privada", production: "Producción" };
export type PayMode = "off" | "test" | "live";
export type Check = { id: string; by: string; at: number; note: string };
type Env = Record<string, string | undefined>;
type Data = { checks: Check[]; merchants: { status?: string; mp?: { test: boolean } }[] };

export const stage = (env: Env): Stage => ((STAGES as readonly string[]).includes(env.LAUNCH_STAGE ?? "") ? (env.LAUNCH_STAGE as Stage) : "early_access");

/** Lo que solo puede confirmar el fundador, con su respaldo. */
export const MANUAL = [
  ["fiscal", "Inscripción en ARCA, Ingresos Brutos y facturación de las comisiones"],
  ["legal", "Términos, privacidad y devoluciones revisados por un abogado"],
  ["datos", "Base de datos personales inscripta ante la AAIP"],
  ["acuerdo", "Acuerdo firmado con al menos un comercio"],
  ["sandbox", "Compra, reembolso y aviso probados con usuarios de prueba de Mercado Pago"],
  ["backup", "Copias de seguridad de la base configuradas y probadas"],
  ["soporte", "Canal de reclamos atendido y publicado"],
] as const;

export function requirements(env: Env, db: Data) {
  const auto: [string, string, boolean][] = [
    ["https", "Dirección pública con HTTPS", !!env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")],
    ["mp_app", "Aplicación de Mercado Pago (MP_CLIENT_ID y MP_CLIENT_SECRET)", !!env.MP_CLIENT_ID && !!env.MP_CLIENT_SECRET],
    ["mp_firma", "Firma de avisos (MP_WEBHOOK_SECRET)", !!env.MP_WEBHOOK_SECRET],
    ["cifrado", "Clave para cifrar las cuentas de los comercios (MP_TOKEN_KEY, 32 caracteres o más)", (env.MP_TOKEN_KEY?.length ?? 0) >= 32],
    ["sin_prueba", "Modo de prueba apagado", env.MP_TEST_MODE !== "true"],
    ["comercio", "Un comercio aprobado con su cuenta real de Mercado Pago vinculada", db.merchants.some((m) => m.status === "aprobado" && m.mp && !m.mp.test)],
  ];
  return [
    ...auto.map(([id, label, ok]) => ({ id, label, ok, manual: false, note: "" })),
    ...MANUAL.map(([id, label]) => { const c = db.checks.find((x) => x.id === id); return { id, label, ok: !!c, manual: true, note: c?.note ?? "" }; }),
  ];
}
/**
 * off: no se cobra. test: solo cuentas de prueba, en beta privada. live: plata real, solo en producción,
 * con todos los requisitos cumplidos y la aprobación escrita del fundador.
 */
export function payModeFor(env: Env, db: Data): PayMode {
  if (env.DEMO_MODE !== "false") return "off";
  const s = stage(env);
  if (s === "private_beta") return env.MP_TEST_MODE === "true" ? "test" : "off";
  if (s === "production") return requirements(env, db).every((r) => r.ok) && db.checks.some((c) => c.id === "aprobacion") ? "live" : "off";
  return "off";
}
