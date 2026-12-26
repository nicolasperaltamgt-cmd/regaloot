import "server-only";
import type { DB, Order } from "@/domain/types";
import { getOrder, getProduct } from "@/domain/engine";
import { day } from "@/domain/views";
export const claimViews = (db: DB, mine: (o: Order) => boolean) => db.claims.filter((k) => mine(getOrder(db, k.orderId))).map((k) => { const o = getOrder(db, k.orderId), p = getProduct(db, o.productId); return { id: k.id, code: o.code, product: p.name, photo: p.photo, reason: k.reason, detail: k.detail, photos: k.photos, want: k.want, status: k.status, by: k.by, events: k.events.map((e) => ({ s: e.s, day: day(e.at) })) }; });
export type ClaimView = ReturnType<typeof claimViews>[number];
