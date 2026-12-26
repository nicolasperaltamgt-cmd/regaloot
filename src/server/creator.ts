import "server-only";
import { cache } from "react";
import { getCreator } from "@/domain/engine";
import { creatorOrder } from "@/domain/views";
import { requireRole } from "./auth";
import { store } from "./store";
/** Datos del panel del creador que inició sesión, ya proyectados. */
export const creatorData = cache(async () => {
  const u = await requireRole("creador"), db = (await store.read()), c = getCreator(db, u.ref);
  return { u, db, c, orders: db.orders.filter((o) => o.handle === c.handle).map((o) => creatorOrder(db, o)), notices: db.notices.filter((n) => n.handle === c.handle).slice(0, 12) };
});
