import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EyeOff } from "lucide-react";
import { ReportBtn } from "@/components/report";
import { ShareBtn } from "@/components/share";
import { Socials } from "@/components/socials";
import { Avatar, Photo } from "@/components/ui";
import { src } from "@/config/photo";
import { Wishlist } from "@/components/wishlist";
import { publicProfile } from "@/domain/views";
import { demoMode } from "@/server/mode";
import { AskBoard } from "@/components/ask";
import { board } from "@/domain/gifts";
import { payMode } from "@/server/pay";
import { store } from "@/server/store";
const now = () => Date.now();
type Q = { params: Promise<{ handle: string }> };
export async function generateMetadata({ params }: Q): Promise<Metadata> {
  const p = publicProfile((await store.read()), (await params).handle);
  return p ? { title: `${p.creator.name} (@${p.creator.handle})`, description: p.creator.bio, ...(p.verified ? {} : { robots: { index: false } }), openGraph: { title: `La lista de regalos de ${p.creator.name}`, description: p.creator.bio, images: [src(p.creator.cover, 1200)] } } : { title: "Perfil no encontrado" };
}
export default async function P({ params }: Q) {
  const p = publicProfile((await store.read()), (await params).handle);
  if (!p) notFound();
  const c = p.creator;
  return (
    <div className="mx-auto max-w-[1400px] pb-24 md:px-6">
      <div className="relative h-48 overflow-hidden sm:h-64 md:h-80 md:rounded-[32px]"><Photo p={c.cover} alt="" sizes="(max-width: 1400px) 100vw, 1400px" priority /></div>
      <div className="wrap grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Avatar p={c.avatar} name={c.name} size={132} className="-mt-[66px] ring-6 ring-bg" />
          <h1 className="mt-4 text-[2.4rem] font-extrabold">{c.name}</h1><p className="text-muted">@{c.handle}</p>{!p.verified && <p className="tag mt-3 bg-warn-bg text-warn">Canal sin verificar</p>}{c.demo && <p className="tag mt-3 border bg-surface">Perfil de ejemplo</p>}
          <p className="mt-4 max-w-xl">{c.bio}</p>
          <div className="my-5 flex gap-2"><ShareBtn c={c} /></div>
          <Socials s={c.socials} demo={c.demo} />
          <p className="mt-6 flex max-w-sm gap-3 text-[15px] text-muted"><EyeOff size={20} className="mt-0.5 shrink-0" />{demoMode ? `${c.name} recibe tu regalo sin que se sepa dónde vive ni dónde lo retira.` : `${c.name} no dio su dirección: ningún fan ve dónde retira sus regalos.`}</p>
          <div className="mt-2"><ReportBtn handle={c.handle} /></div>
        </div>
        <div id="lista" className="min-w-0 scroll-mt-20">{demoMode ? <Wishlist p={p} /> : <AskBoard c={{ handle: c.handle, name: c.name }} list={board(await store.read(), c.handle, now(), await payMode())} />}</div>
      </div>
    </div>
  );
}
