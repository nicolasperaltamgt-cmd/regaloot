"use client";
import { Check, Plus } from "lucide-react";
import { toggleWish } from "@/server/actions";
import { Act } from "./ui";
export const WishToggle = ({ id, has, small }: { id: string; has: boolean; small?: boolean }) => <Act run={() => toggleWish({ productId: id })} ok={has ? "Lo sacaste de tu lista." : "Sumado a tu lista."} className={`btn ${small ? "btn-sm w-full" : ""} ${has ? "btn-line" : "btn-main"}`}>{has ? <Check size={18} /> : <Plus size={18} />}{has ? "En tu lista" : "Agregar a mi lista"}</Act>;
