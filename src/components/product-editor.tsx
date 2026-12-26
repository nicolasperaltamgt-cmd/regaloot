"use client";
import { useState } from "react";
import { ImagePlus, Pencil, Plus } from "lucide-react";
import { ars } from "@/domain/finance";
import { CATS, type Product } from "@/domain/types";
import { saveProduct } from "@/server/actions";
import { Modal, Photo, Switch, toast, UploadBtn, useAct } from "./ui";
type D = Omit<Product, "id" | "merchantId"> & { id?: string };
const blank: D = { name: "", cat: "Gaming", price: 0, desc: "", photo: "", variants: [], stock: 10, active: true };
export function ProductEditor({ products, cats = CATS }: { products: Product[]; cats?: readonly Product["cat"][] }) {
  const [d, set] = useState<D | null>(null);
  return <><button className="btn btn-main mb-6" onClick={() => set(blank)}><Plus size={20} />Agregar producto</button><ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">{products.map((p) => <li key={p.id} className="flex flex-col"><span className={`relative block aspect-square overflow-hidden rounded-[20px] ${p.active ? "" : "opacity-40"}`}><Photo p={p.photo} alt="" sizes="(max-width: 768px) 50vw, 260px" /></span><b className="mt-3 leading-snug">{p.name}</b><span className="text-muted">{ars(p.price)}</span><span className={`mb-3 text-[15px] ${p.active && p.stock > 5 ? "text-muted" : "text-warn"}`}>{!p.active ? "Pausado" : p.stock ? `${p.stock} en stock` : "Sin stock"}</span><button className="btn btn-line btn-sm mt-auto" onClick={() => set({ id: p.id, name: p.name, cat: p.cat, price: p.price, desc: p.desc, photo: p.photo, variants: p.variants, stock: p.stock, active: p.active, shipCost: p.shipCost ?? 0 })}><Pencil size={17} />Editar</button></li>)}</ul><Modal open={!!d} close={() => set(null)} title={d?.id ? "Editar producto" : "Producto nuevo"}>{d && <Form init={d} cats={cats} close={() => set(null)} />}</Modal></>;
}
function Form({ init, close, cats }: { init: D; close: () => void; cats: readonly Product["cat"][] }) {
  const [d, set] = useState(init), [vars, setVars] = useState(init.variants.join(", ")), [act, busy] = useAct(), up = (p: Partial<D>) => set((x) => ({ ...x, ...p }));
  return <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); if (!d.photo) return toast("Subí una foto del producto.", true); act(() => saveProduct({ ...d, variants: vars.split(",").map((v) => v.trim()).filter(Boolean) }), "Producto guardado.", close); }}>
    <div className="flex items-center gap-4">{d.photo && <span className="relative size-24 overflow-hidden rounded-2xl"><Photo p={d.photo} alt="Foto del producto" sizes="190px" /></span>}<UploadBtn max={1200} done={(photo) => up({ photo })}><ImagePlus size={18} />{d.photo ? "Cambiar foto" : "Subir foto"}</UploadBtn></div>
    <div><label className="label" htmlFor="xn">Nombre</label><input id="xn" required minLength={3} maxLength={80} className="field" value={d.name} onChange={(e) => up({ name: e.target.value })} /></div>
    <div className="grid grid-cols-2 gap-4"><div><label className="label" htmlFor="xp">Precio en pesos</label><input id="xp" type="number" inputMode="numeric" required min={1000} className="field" value={d.price || ""} onChange={(e) => up({ price: Math.round(+e.target.value) })} /></div><div><label className="label" htmlFor="xs">Stock</label><input id="xs" type="number" inputMode="numeric" required min={0} max={9999} className="field" value={d.stock} onChange={(e) => up({ stock: Math.round(+e.target.value) })} /></div></div>
    <div><label className="label" htmlFor="xe">Costo de envío en pesos (0 si está incluido)</label><input id="xe" type="number" inputMode="numeric" min={0} max={500000} className="field" value={d.shipCost ?? 0} onChange={(e) => up({ shipCost: Math.round(+e.target.value) })} /></div>
    <div><label className="label" htmlFor="xc">Categoría</label><select id="xc" className="field" value={d.cat} onChange={(e) => up({ cat: e.target.value as D["cat"] })}>{cats.map((c) => <option key={c}>{c}</option>)}</select></div>
    <div><label className="label" htmlFor="xv">Variantes, separadas por coma</label><input id="xv" className="field" placeholder="S, M, L" value={vars} onChange={(e) => setVars(e.target.value)} /></div>
    <div><label className="label" htmlFor="xd">Descripción</label><textarea id="xd" required minLength={10} maxLength={400} rows={3} className="field" value={d.desc} onChange={(e) => up({ desc: e.target.value })} /></div>
    <Switch on={d.active} set={(active) => up({ active })}>Disponible para regalar</Switch><button className="btn btn-main" disabled={busy}>Guardar producto</button></form>;
}
