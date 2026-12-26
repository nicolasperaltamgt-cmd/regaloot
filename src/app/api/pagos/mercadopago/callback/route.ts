import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { stage } from "@/domain/launch";
import { me } from "@/server/auth";
import { link } from "@/server/mp-auth";
import { open } from "@/server/mp-crypto";
import { siteUrl } from "@/server/pay";

export async function GET(req: Request) {
  const u = await me(), jar = await cookies(), q = new URL(req.url).searchParams, saved = jar.get("regaloot_mp")?.value;
  jar.delete({ name: "regaloot_mp", path: "/api/pagos/mercadopago" });
  if (u?.role !== "comercio") redirect("/ingresar?rol=comercio");
  let result = "error";
  try {
    const s = JSON.parse(open(saved ?? "")) as { state: string; verifier: string; u: string };
    if (s.state !== q.get("state") || s.u !== u.id || !q.get("code")) throw new Error("La autorización no coincide.");
    await link(u.ref, q.get("code")!, s.verifier, `${siteUrl()}/api/pagos/mercadopago/callback`, stage(process.env) !== "production");
    result = "ok";
  } catch (e) { console.error("vincular Mercado Pago", (e as Error).message); }
  redirect(`/comercio?mp=${result}`);
}
