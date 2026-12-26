import "server-only";
import { cache } from "react";
import { merchantOrder } from "@/domain/views";
import { requireRole } from "./auth";
import { store } from "./store";
export const merchantData = cache(async () => {
  const u = await requireRole("comercio"), db = (await store.read()), m = db.merchants.find((x) => x.id === u.ref)!;
  return { u, db, m, orders: db.orders.filter((o) => o.merchantId === m.id).map((o) => merchantOrder(db, o)), products: db.products.filter((p) => p.merchantId === m.id) };
});
