"use client";
import { useUrl } from "./share";
import { CopyBtn } from "./ui";
export const OrderLink = ({ token }: { token: string }) => { const u = useUrl(`/pedido/${token}`); return <><CopyBtn text={u}>Copiar enlace de seguimiento</CopyBtn><p className="hint -mt-1 text-center">Guardalo: es la única forma de volver a este pedido.</p></>; };
