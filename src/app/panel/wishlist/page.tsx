import Link from "next/link";
import { Title } from "@/components/chrome";
import { WishEditor } from "@/components/wish-editor";
import { demoMode } from "@/server/mode";
import { ListEditor } from "@/components/ask";
import { fresh, listed } from "@/domain/asks";
import { creatorData } from "@/server/creator";
export default async function P() {
  const { db, c } = await creatorData();
  if (!demoMode) return <><Title sub="Vos elegís qué aparece en tu perfil.">Pedidos y lista</Title><ListEditor fresh={fresh(db, c.handle)} list={listed(db, c.handle)} /><p className="mt-8"><Link href="/catalogo" className="btn btn-line btn-sm">Ver el catálogo de comercios</Link></p></>;
  return <><Title sub="Lo que elijas acá es lo que tu comunidad te puede regalar.">Mi lista de regalos</Title><WishEditor name={c.name} wishes={db.wishes.filter((w) => w.handle === c.handle).flatMap((w) => { const p = db.products.find((x) => x.id === w.productId); return p ? [{ id: w.id, productId: p.id, name: p.name, photo: p.photo, price: p.price, max: w.max, got: w.got, featured: w.featured, note: w.note, active: p.active && p.stock > 0 }] : []; })} products={db.products.filter((p) => p.active).map(({ id, name, cat, price, photo }) => ({ id, name, cat, price, photo }))} /></>;
}
