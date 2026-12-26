"use client";
import { useUrl } from "./share";
import { CopyBtn } from "./ui";
export const CopyLink = ({ handle }: { handle: string }) => <CopyBtn text={useUrl(`/${handle}`)} className="btn btn-main btn-sm">Copiar mi enlace</CopyBtn>;
