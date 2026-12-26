import "server-only";
import { cache } from "react";
import type { Campaign, DB } from "@/domain/types";
import { requireRole } from "./auth";
import { store } from "./store";
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
/** Alcance estimado: supuesto de la demo, no una medición. */
const REACH = 0.62;
export function perf(db: DB, k: Campaign) {
  const o = db.orders.filter((x) => x.campaignId === k.id && x.status !== "reembolsado"), impressions = sum(k.impressions), clicks = sum(k.clicks), sales = sum(o.map((x) => x.costs.price));
  return { orders: o, impressions, clicks, reach: Math.round(impressions * REACH), conversions: o.length, sales, spent: sum(o.map((x) => x.costs.sponsor)) };
}
export const sponsorData = cache(async () => { const u = await requireRole("sponsor"), db = (await store.read()); return { u, db, list: db.campaigns.filter((k) => k.sponsorId === u.ref).map((k) => ({ k, p: perf(db, k) })) }; });
