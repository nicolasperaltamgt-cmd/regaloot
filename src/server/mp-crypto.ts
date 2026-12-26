import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** Cifrado de claves guardadas y firma de avisos. Sin acceso a la base, para poder probarlo solo. */
const key = () => { const k = process.env.MP_TOKEN_KEY ?? ""; if (k.length < 32) throw new Error("Falta MP_TOKEN_KEY."); return createHash("sha256").update(k).digest(); };
export function seal(v: string) { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv), d = Buffer.concat([c.update(v, "utf8"), c.final()]); return [iv, c.getAuthTag(), d].map((x) => x.toString("base64url")).join("."); }
export function open(v: string) { const [iv, tag, d] = v.split(".").map((x) => Buffer.from(x, "base64url")), c = createDecipheriv("aes-256-gcm", key(), iv, { authTagLength: 16 }); c.setAuthTag(tag); return Buffer.concat([c.update(d), c.final()]).toString("utf8"); }

/** Firma de los avisos (x-signature), según la documentación de Webhooks de Mercado Pago. */
export function validSignature(secret: string, signature: string | null, requestId: string | null, dataId: string) {
  const part = Object.fromEntries((signature ?? "").split(",").map((x) => x.trim().split("=", 2))) as { ts?: string; v1?: string };
  if (!part.ts || !part.v1) return false;
  const manifest = `${dataId ? `id:${dataId.toLowerCase()};` : ""}${requestId ? `request-id:${requestId};` : ""}ts:${part.ts};`;
  const good = Buffer.from(createHmac("sha256", secret).update(manifest).digest("hex")), got = Buffer.from(part.v1);
  return good.length === got.length && timingSafeEqual(good, got);
}
