import { demoOnly } from "@/server/mode";
import { Title } from "@/components/chrome";
import { Empty, Photo } from "@/components/ui";
import { brandOf } from "@/domain/views";
import { creatorData } from "@/server/creator";
export default async function P() { demoOnly();
  const { db, c } = await creatorData(), list = db.campaigns.filter((k) => k.handles.includes(c.handle) && k.status !== "pausada");
  return <><Title sub="Una marca paga parte del regalo. Siempre aparece como patrocinado en tu lista.">Campañas en tu lista</Title>{list.length ? <ul className="grid gap-4">{list.map((k) => <li key={k.id} className="panel"><div className="flex flex-wrap justify-between gap-2"><h2 className="h3">{k.name}</h2><span className={`tag ${k.status === "activa" ? "bg-ok-bg text-ok" : "bg-raised text-muted"}`}>{k.status === "activa" ? "Activa" : "Finalizada"}</span></div><p className="mt-1 text-muted">{brandOf(db, k.sponsorId)} paga {k.pct} % de estos productos. Es una marca ficticia.</p><div className="mt-4 flex flex-wrap gap-4">{k.products.map((id) => { const p = db.products.find((x) => x.id === id); return p && <span key={id} className="flex items-center gap-3"><span className="relative size-14 overflow-hidden rounded-2xl"><Photo p={p.photo} alt="" sizes="120px" /></span><span><b className="block">{p.name}</b><span className="text-[15px] text-muted">{db.wishes.some((w) => w.handle === c.handle && w.productId === id) ? "Está en tu lista" : "No está en tu lista"}</span></span></span>; })}</div></li>)}</ul> : <Empty title="No hay campañas para vos">Cuando una marca quiera sumar productos a tu lista, la vas a ver acá.</Empty>}</>;
}
