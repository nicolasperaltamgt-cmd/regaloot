"use client";
import { cancelOrder } from "@/server/actions";
import { Act } from "./ui";
export const CancelBtn = ({ token }: { token: string }) => <Act className="btn btn-sm btn-bad" run={() => cancelOrder({ token })} ok="Cancelaste el regalo. El reembolso es simulado." confirm="Se cancela el regalo y se reembolsa el total. Esta acción no se puede deshacer.">Cancelar y pedir reembolso</Act>;
