import { publicProfile } from "@/domain/views";
import { ip, limited } from "@/server/auth";
import { store } from "@/server/store";

export async function GET(_: Request, { params }: { params: Promise<{ handle: string }> }) {
  if (await limited(`perfil:${await ip()}`, 120)) return Response.json({ error: "Demasiadas solicitudes." }, { status: 429 });
  const p = publicProfile((await store.read()), (await params).handle);
  return p ? Response.json(p) : Response.json({ error: "No encontramos ese perfil." }, { status: 404 });
}
