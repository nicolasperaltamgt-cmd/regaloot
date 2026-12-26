export type Role = "creador" | "comercio" | "sponsor" | "admin";
export type User = { id: string; email: string; name: string; role: Role; ref: string; pass?: string; blocked?: boolean; /** Cambio de contraseña: pedido, huella del enlace y desde cuándo valen las sesiones. */ resetAsk?: number; reset?: { hash: string; until: number }; since?: number };

export const SOCIALS = ["kick", "twitch", "youtube", "instagram", "tiktok"] as const;
export type Social = (typeof SOCIALS)[number];

export const CATS = ["Tecnología", "Gaming", "Fútbol", "Deportes", "Indumentaria", "Audio", "Accesorios", "Setup", "Alimentos", "Lifestyle", "Decoración", "Periféricos", "Streaming", "Otros"] as const;
export type Cat = (typeof CATS)[number];
export const NICHES = ["Gaming", "Fútbol", "Entretenimiento", "Música", "Lifestyle"] as const;

export type AlertCfg = { key: string; color: string; style: "tarjeta" | "banda"; seconds: number; showMessage: boolean };
export type Creator = {
  handle: string; name: string; bio: string; avatar: string; cover: string; accent: string; niche: string;
  socials: Partial<Record<Social, string>>;
  /** PRIVADO: nunca sale de las vistas del propio creador. */
  pointId: string | null;
  privacy: { showThanks: boolean; showGifters: boolean; acceptMessages: boolean };
  alert: AlertCfg; visits: number[]; suspended?: boolean; demo: boolean;
  /** Código a la espera de verificar el canal. Si no está, el canal ya fue verificado. */
  proof?: string; /** PRIVADO: sucursal de correo y quién retira. Nunca un domicilio. */ pickup?: { who: string; branch: string };
};
export type Ask = { id: string; handle: string; item: string; fans: string[]; own: boolean; status: "nuevo" | "quiere" | "no"; hidden: boolean; at: number; /** Producto del catálogo de un comercio. */ productId?: string; /** Precio para el fan y costo interno, en pesos. */ price?: number; cost?: number; pricedAt?: number };
export type Wish = { id: string; handle: string; productId: string; max: number; got: number; featured: boolean; note: string };
export type Merchant = {
  id: string; name: string; about: string; commission: number;
  /** Comercios de la versión real. Datos fiscales y de contacto: PRIVADOS. */
  status?: "pendiente" | "aprobado" | "rechazado" | "suspendido"; at?: number; legalName?: string; cuit?: string; taxStatus?: "monotributo" | "responsable_inscripto" | "exento"; phone?: string; shipping?: string; returns?: string;
  /** PRIVADO: cuenta de Mercado Pago vinculada por OAuth. Las claves van cifradas. */
  mp?: { userId: string; access: string; refresh: string; expires: number; test: boolean };
};
export type Product = {
  id: string; name: string; cat: Cat; price: number; desc: string; photo: string; variants: string[]; stock: number;
  merchantId: string; active: boolean; shipCost?: number;
};

export const FLOW = ["iniciado", "pagado", "preparando", "en_camino", "disponible", "retirado"] as const;
export type Status = (typeof FLOW)[number] | "incidencia" | "devolucion" | "reembolsado";
export type Costs = { price: number; ship: number; service: number; sponsor: number; total: number };
export type Order = {
  id: string; code: string; token: string; handle: string; productId: string; variant: string; merchantId: string;
  costs: Costs; commission: number; margin: number; campaignId: string | null;
  fan: { name: string; email: string; showName: boolean }; message: string; flagged: string | null; hidden: boolean;
  status: Status; events: { s: Status; at: number }[];
  /** PRIVADO: logística. */
  pointId: string; pickup: string | null;
  thanks: string | null; demo: boolean;
};

export const REASONS = {
  danado: "Producto dañado", equivocado: "Producto equivocado", rechazo: "Regalo rechazado antes del despacho",
  no_retirado: "Pedido no retirado", cancelacion: "Cancelación del comprador", cambio: "Cambio de producto",
} as const;
export type Reason = keyof typeof REASONS;
export type ClaimStatus = "abierto" | "aprobado" | "resuelto" | "rechazado";
export type Claim = {
  id: string; orderId: string; reason: Reason; by: "fan" | "creador" | "admin"; detail: string; photos: string[];
  want: "reembolso" | "cambio"; status: ClaimStatus; events: { s: ClaimStatus; at: number }[];
};
export type Point = { id: string; name: string; kind: "Correo" | "Locker" | "Comercio" | "Centro logístico"; zone: string; hours: string; late: boolean; weekend: boolean; x: number; y: number; active: boolean };
export type Campaign = {
  id: string; sponsorId: string; name: string; status: "activa" | "pausada" | "finalizada"; budget: number; spent: number; pct: number;
  products: string[]; handles: string[]; impressions: number[]; clicks: number[];
};
export type Lead = { id: string; company: string; name: string; email: string; kind: string; message: string; founder: boolean; at: number; status: "nueva" | "contactada" | "cerrada" };
export type Report = { id: string; handle: string; reason: string; at: number; status: "abierto" | "resuelto" };
export type Notice = { id: string; handle: string; text: string; href: string; at: number; read: boolean };
export type AlertEvt = { id: string; handle: string; fan: string; product: string; photo: string; message: string; at: number };
export type Audit = { id: string; at: number; actor: string; action: string; target: string };
export type Media = { id: string; owner: string; private: boolean; mime: string; data: string };
export type Finance = {
  service: number; shipCharge: number; shipCost: number; processing: number; tax: number; returns: number; sponsorship: number; allowNegative: boolean;
};
export type DB = {
  v: number; seededAt: number; users: User[]; creators: Creator[]; wishes: Wish[]; merchants: Merchant[]; products: Product[];
  orders: Order[]; claims: Claim[]; points: Point[]; campaigns: Campaign[]; leads: Lead[]; reports: Report[]; notices: Notice[];
  alerts: AlertEvt[]; audit: Audit[]; media: Media[]; asks: Ask[]; gifts: Gift[]; finance: Finance; checks: import("./launch").Check[];
};
export type GiftState = "pendiente" | "pagado" | "comprado" | "enviado" | "recibido" | "devolviendo" | "reembolsado";
/** Regalo pagado de la versión real. */
export type Gift = {
  id: string; token: string; code: string; askId: string; handle: string; item: string; price: number; name: string; message: string; state: GiftState; at: number; events: { s: GiftState; at: number }[];
  /** PRIVADO: costo, pago y seguimiento del correo. */
  cost: number; productId?: string; merchantId?: string; /** Comisión de Regaloot. */ fee?: number; seller?: string; revoked?: string; late?: boolean; payId?: string; badPay?: string; test?: boolean; track?: string; asked?: number; thanks?: string;
};
export class AppError extends Error {}
