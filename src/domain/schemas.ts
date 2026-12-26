import { z } from "zod";
import { reserved } from "@/config/brand";
import { MANUAL } from "./launch";
import { validCuit } from "./partners";
import { CATS, NICHES, REASONS } from "./types";

const text = (max: number, min = 0) => z.string().trim().min(min, min > 1 ? `Escribí al menos ${min} caracteres.` : "Completá este campo.").max(max, `Hasta ${max} caracteres.`);
export const handle = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "Usá de 3 a 20 letras, números o guion bajo.").refine((h) => !reserved.includes(h), "Ese nombre está reservado.");
export const email = z.email("Revisá el email.").max(120);
export const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
/** Solo fotos del banco de la demo o archivos subidos a la propia app. */
export const image = z.string().regex(/^(photo-[\w-]+|\/img\/[\w-]+|\/api\/media\/[\w-]+)$/, "Imagen no válida.");
const id = z.string().regex(/^[\w-]{1,64}$/);
const social = z.string().trim().max(40).regex(/^[\w.@-]*$/, "Escribí solo el usuario, sin enlace.");
export const socials = z.object({ kick: social, twitch: social, youtube: social, instagram: social, tiktok: social }).partial();

export const s = {
  id: z.object({ id }),
  partner: z.object({
    email, password: z.string().min(10, "La contraseña necesita al menos 10 caracteres.").max(100), name: text(60, 2), legalName: text(100, 3), cuit: z.string().trim().refine(validCuit, "Revisá el CUIT."),
    taxStatus: z.enum(["monotributo", "responsable_inscripto", "exento"]), phone: z.string().trim().regex(/^[+\d\s()-]{8,25}$/, "Revisá el teléfono."), about: text(300, 10), shipping: text(300, 10), returns: text(300, 10),
    terms: z.literal(true, "Aceptá las condiciones para comercios."),
  }),
  reviewPartner: z.object({ id, status: z.enum(["aprobado", "rechazado", "suspendido"]), commission: z.number().min(0).max(30) }),
  launchCheck: z.object({ id: z.enum([...MANUAL.map((m) => m[0]), "aprobacion"] as unknown as [string, ...string[]]), done: z.boolean(), note: text(200, 10) }),
  revoke: z.object({ code: z.string().trim().toUpperCase().regex(/^RG\d{6}$/, "El código empieza con RG y tiene 6 números."), operation: z.string().trim().regex(/^\d{1,30}$/, "Escribí solo los números de la operación.") }),
  shipGift: z.object({ id, to: z.enum(["comprado", "enviado"]), track: text(60) }),
  login: z.object({ email, password: z.string().min(1).max(100) }),
  checkout: z.object({
    handle, productId: id, variant: text(40), message: text(200), name: text(40), email, showName: z.boolean(),
    method: z.enum(["mercadopago", "rechazar"]),
  }),
  signup: z.object({
    email, password: z.string().min(8, "La contraseña necesita al menos 8 caracteres.").max(100), handle, name: text(40, 2), avatar: image, cover: image,
    bio: text(280), niche: z.enum(NICHES), socials, products: z.array(id).max(40), pointId: id.or(z.literal("")), adult: z.boolean().optional(),
  }),
  profile: z.object({
    name: text(40, 2), bio: text(280), avatar: image, cover: image, accent: color, niche: z.enum(NICHES), socials,
    privacy: z.object({ showThanks: z.boolean(), showGifters: z.boolean(), acceptMessages: z.boolean() }),
  }),
  ask: z.object({ who: z.string().trim().toLowerCase().transform((x) => x.replace(/^@/, "")).pipe(z.string().regex(/^[a-z0-9_]{3,25}$/, "Escribí el usuario del streamer, sin espacios ni enlace.")), item: text(80, 3) }),
  askOwn: z.object({ item: text(80, 3) }),
  askAnswer: z.object({ id, to: z.enum(["quiere", "no"]) }),
  gift: z.object({ id, handle, price: z.number().int().positive(), name: text(40), message: text(200), terms: z.literal(true, "Aceptá los términos para seguir.") }),
  giftPrice: z.object({ id, cost: z.number().int("Sin centavos.").min(1, "Completá cuánto te cuesta.").max(20_000_000), price: z.number().int("Sin centavos.").min(1000, "El precio mínimo es $1.000.").max(20_000_000), loss: z.boolean() }),
  giftStep: z.object({ id, to: z.enum(["comprado", "enviado"]), track: text(60) }),
  pickup: z.object({ who: text(60, 3), branch: text(120, 8), notHome: z.literal(true, "Confirmá que es una sucursal y no tu casa.") }),
  got: z.object({ id, thanks: text(200) }),
  resetAsk: z.object({ email }),
  resetDo: z.object({ token: z.string().regex(/^[\w-]{43}$/), password: z.string().min(8, "La contraseña necesita al menos 8 caracteres.").max(100) }),
  password: z.object({ password: z.string().min(1).max(100) }),
  wish: z.object({ productId: id }),
  wishEdit: z.object({ id, max: z.number().int().min(1).max(20), featured: z.boolean(), note: text(80) }),
  move: z.object({ id, dir: z.union([z.literal(-1), z.literal(1)]) }),
  thanks: z.object({ id, text: text(200, 2) }),
  claim: z.object({ id, reason: z.enum(Object.keys(REASONS) as [keyof typeof REASONS]), detail: text(500, 5), want: z.enum(["reembolso", "cambio"]), photos: z.array(z.string().regex(/^\/api\/media\/[\w-]+$/)).max(3) }),
  cancel: z.object({ token: z.string().regex(/^[\w-]{20,64}$/) }),
  claimStep: z.object({ id, to: z.enum(["aprobado", "resuelto", "rechazado"]) }),
  alert: z.object({ color, style: z.enum(["tarjeta", "banda"]), seconds: z.number().int().min(3).max(20), showMessage: z.boolean() }),
  product: z.object({
    id: id.optional(), name: text(80, 3), cat: z.enum(CATS), price: z.number().int().min(1000, "El precio mínimo es $1.000.").max(20_000_000), desc: text(400, 10),
    photo: image, variants: z.array(text(30, 1)).max(8), stock: z.number().int().min(0).max(9999), active: z.boolean(), shipCost: z.number().int().min(0).max(500_000).optional(),
  }),
  campaign: z.object({ name: text(60, 3), budget: z.number().int().min(50_000, "El presupuesto mínimo es $50.000.").max(100_000_000), pct: z.number().int().min(5).max(50), products: z.array(id).min(1, "Elegí al menos un producto.").max(10), handles: z.array(handle).min(1, "Elegí al menos un creador.").max(20) }),
  lead: z.object({ company: text(80, 2), name: text(60, 2), email, kind: z.enum(["Marca", "Comercio", "Operador logístico", "Inversor", "Creador"]), message: text(800), founder: z.boolean() }),
  report: z.object({ handle, reason: text(300, 5) }),
  finance: z.object({
    service: z.number().min(0).max(40), shipCharge: z.number().int().min(0).max(200_000), shipCost: z.number().int().min(0).max(200_000), processing: z.number().min(0).max(30),
    tax: z.number().min(0).max(60), returns: z.number().min(0).max(40), sponsorship: z.number().int().min(0).max(500_000), allowNegative: z.boolean(),
  }),
  reveal: z.object({ handle, reason: text(200, 10) }),
  adminFlag: z.object({ kind: z.enum(["creador", "producto", "punto", "usuario", "mensaje", "reporte", "solicitud", "canal", "pedido"]), id: z.string().max(64) }),
};
