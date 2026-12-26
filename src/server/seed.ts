import type { Campaign, Cat, Creator, DB, Order, Point, Product, Status } from "@/domain/types";
import { FLOW } from "@/domain/types";
import { split } from "@/domain/finance";

/** Datos ficticios. Ningún creador, comercio, marca, punto o métrica de este archivo es real. */
const rng = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
/** Subilo cuando cambien los datos sembrados: la demo se regenera sola. */
export const VERSION = 10;
const H = 36e5, D = 24 * H;

const pic = (p: string) => (p.startsWith("/") ? p : `photo-${p}`);

type P = [id: string, name: string, cat: Cat, price: number, photo: string, merchant: string, variants: string[], desc: string];
const products: P[] = [
  ["auris", "Auriculares inalámbricos", "Audio", 189900, "1505740420928-5e560c06d30e", "respawn", ["Crema", "Negro"], "Cancelación de ruido, 30 horas de batería y almohadillas suaves."],
  ["teclado", "Teclado mecánico compacto", "Setup", 118900, "/img/teclado", "respawn", ["Lineal", "Táctil"], "Formato 60 %, retroiluminado, teclas de doble inyección y cable trenzado desmontable."],
  ["mouse", "Mouse ultraliviano", "Gaming", 72900, "1771444700533-ff7aa34d29fe", "respawn", ["Negro"], "Carcasa perforada de 62 gramos, sensor de alta precisión y cable flexible."],
  ["barrasled", "Barras de luz LED", "Setup", 52900, "1559619081-8fd2cc754ca3", "respawn", [], "Dos barras con 16 colores, modos con ritmo y control desde el celular."],
  ["arodeluz", "Aro de luz LED", "Setup", 46900, "1771444700441-6e8bc12f16d6", "respawn", ["26 cm", "36 cm"], "Tres temperaturas de color, intensidad regulable y trípode extensible."],
  ["tablet", "Tablet 11\" con lápiz", "Tecnología", 689900, "1604399852419-f67ee7d5f2ef", "nodo", ["128 GB", "256 GB"], "Pantalla de 11 pulgadas, lápiz incluido y batería para todo el día. Ideal para dibujar, leer el chat o editar miniaturas."],
  ["reloj", "Reloj inteligente", "Tecnología", 214900, "1579586337278-3befd40fd17a", "nodo", ["Negro", "Arena"], "Mide pulso, sueño y entrenamientos. Resistente al agua y con siete días de batería."],
  ["camara", "Cámara para video", "Tecnología", 1249900, "1564466809058-bf4114d55352", "nodo", [], "Cuerpo réflex con lente 18-55 mm, grabación en alta definición y salida limpia para transmitir."],
  ["joystick", "Joystick inalámbrico", "Gaming", 94900, "/img/joystick", "respawn", ["Blanco", "Negro"], "Gatillos de recorrido corto, vibración y conexión por Bluetooth o cable."],
  ["silla", "Silla gamer reclinable", "Gaming", 389900, "1670946839270-cc4febd43b09", "respawn", ["Blanco y negro"], "Respaldo reclinable, apoyabrazos regulables y almohadón lumbar para directos largos."],
  ["mesa", "Juego de mesa familiar", "Gaming", 45900, "1629760946220-5693ee4c46ac", "respawn", [], "Para 2 a 6 personas, partidas de 40 minutos. Tablero, fichas y dados incluidos."],
  ["pelota", "Pelota de cuero N.º 5", "Fútbol", 58900, "1660926655155-8b1f8f9079f5", "potrero", [], "Costura reforzada y cámara de butilo. Para césped natural o sintético."],
  ["guantes", "Guantes de arquero", "Fútbol", 64900, "1760177379284-b68471fdd217", "potrero", ["8", "9", "10"], "Palma de látex con buen agarre en seco y mojado, muñequera elástica."],
  ["botines", "Botines para césped", "Fútbol", 139900, "1529900748604-07564a03e7a6", "potrero", ["40", "41", "42", "43", "44"], "Suela con tapones cónicos, capellada liviana y ajuste firme."],
  ["zapas", "Zapatillas urbanas", "Deportes", 129900, "1560769629-975ec94e6a86", "potrero", ["38", "39", "40", "41", "42", "43"], "Amortiguación liviana y suela con buen agarre para caminar o entrenar."],
  ["yoga", "Set de dos mats", "Deportes", 49900, "1763004871583-4183d64096b1", "potrero", ["Bordó y verde"], "Dos colchonetas antideslizantes de 6 mm con correa para transportarlas."],
  ["botella", "Botella térmica", "Deportes", 32900, "1602143407151-7111542de6e8", "potrero", ["Verde", "Negra"], "Acero inoxidable de doble pared. Mantiene frío 24 horas y calor 12."],
  ["buzo", "Buzo de algodón pesado", "Indumentaria", 69900, "1620799140188-3b2a02fd9a77", "tramo", ["S", "M", "L", "XL"], "Friza peinada de 340 gramos, capucha doble y corte amplio."],
  ["remera", "Remera básica premium", "Indumentaria", 28900, "1651761179569-4ba2aa054997", "tramo", ["S", "M", "L", "XL"], "Algodón peinado, cuello reforzado y costuras dobles."],
  ["gorra", "Gorra lavada", "Indumentaria", 24900, "1521369909029-2afed882baee", "tramo", ["Gris"], "Gabardina con lavado gastado, visera curva y cierre regulable."],
  ["aurisestudio", "Auriculares de estudio", "Audio", 246900, "1618366712010-f4ae9c647dcb", "nodo", ["Negro"], "Respuesta plana para mezclar, cable desmontable y estuche rígido."],
  ["parlante", "Parlante portátil", "Audio", 89900, "1589003077984-894e133dabab", "nodo", ["Negro"], "Sonido 360 con luces, resistente a salpicaduras y 15 horas de uso."],
  ["microfono", "Micrófono USB con luces", "Audio", 164900, "/img/microfono", "nodo", [], "Conexión USB, filtro antipop, control de ganancia y base de mesa incluida."],
  ["vinilo", "Vinilo compilado", "Audio", 38900, "1580656449278-e8381933522c", "tramo", [], "Edición de 180 gramos con sobre ilustrado. Selección de música instrumental."],
  ["guitarra", "Guitarra acústica", "Audio", 279900, "1778154904340-1e99b32d0ac7", "tramo", [], "Tapa de abeto, clavijero metálico y funda acolchada."],
  ["mochila", "Mochila para notebook", "Accesorios", 84900, "1553062407-98eeb64c6a62", "tramo", ["Azul"], "Compartimento acolchado de 15 pulgadas, tela repelente al agua y bolsillo oculto."],
  ["taza", "Taza de cerámica", "Accesorios", 14900, "1650959858546-d09833d5317b", "almacen", ["Blanca"], "350 ml, apta para microondas y lavavajillas."],
  ["atajos", "Panel de atajos de 15 teclas", "Setup", 259900, "/img/atajos", "respawn", [], "Quince teclas con pantalla para cambiar escenas, silenciar el micrófono o lanzar efectos en vivo."],
  ["headset", "Auriculares gamer con micrófono", "Gaming", 98900, "/img/headset", "respawn", ["Blanco"], "Micrófono rebatible, almohadillas de tela transpirable, luces laterales y cable trenzado."],
  ["webcam", "Webcam para streaming", "Setup", 109900, "1623949556303-b0d17d198863", "respawn", [], "Video fluido, enfoque automático y soporte para monitor o trípode."],
  ["monitor", "Monitor curvo 27\"", "Setup", 419900, "/img/monitor", "respawn", [], "Pantalla curva de alta frecuencia, marco fino y base regulable en altura."],
  ["mate", "Mate con bombilla", "Alimentos", 36900, "1784475844948-e9abada34215", "almacen", [], "Calabaza forrada, virola de alpaca y bombilla de acero. Viene curado."],
  ["cafe", "Café en grano de origen", "Alimentos", 21900, "1562051036-e0eea191d42f", "almacen", ["250 g", "500 g"], "Tueste medio con notas a chocolate y frutos secos. Tostado en el mes."],
  ["bombones", "Caja de bombones", "Alimentos", 29900, "1687795097254-f019f9d7fd17", "almacen", [], "Dieciséis bombones artesanales surtidos. Contiene leche, soja y frutos secos."],
  ["alfajores", "Alfajores de maicena", "Alimentos", 18900, "1517400847543-fd27a32c8d12", "almacen", ["Caja x 6", "Caja x 12"], "Rellenos con mucho dulce de leche. Contiene gluten y leche."],
  ["vela", "Vela aromática", "Lifestyle", 16900, "1528351655744-27cc30462816", "almacen", ["Vainilla", "Madera"], "Cera de soja en vaso de vidrio, 40 horas de duración."],
  ["planta", "Planta de interior", "Decoración", 27900, "1609061801093-1b7a8a574c69", "almacen", [], "Pilea en maceta de cerámica. Necesita luz indirecta y poco riego."],
  ["lampara", "Lámpara de mesa", "Decoración", 57900, "1769255119650-f658d3dbc397", "tramo", ["Lino"], "Base de madera, pantalla de lino y luz cálida regulable."],
];

type C = [handle: string, name: string, niche: string, accent: string, avatar: string, cover: string, bio: string, socials: Creator["socials"], wishes: string[]];
const creators: C[] = [
  ["lunavera", "Luna Vera", "Gaming", "#53FC18", "/img/lunavera", "/img/portada-luna", "Juegos indie, charlas largas y partidas con la comunidad. Directos de lunes a jueves a las 21.", { kick: "lunavera_demo", instagram: "lunavera_demo" }, ["teclado", "auris", "mouse", "barrasled", "arodeluz", "buzo", "parlante", "planta", "silla", "monitor", "webcam", "mesa"]],
  ["tuterios", "Tute Ríos", "Fútbol", "#15803D", "/img/tuterios", "/img/portada-futbol", "Reacciones, táctica y potrero. Los domingos, transmisión de la fecha completa con la comunidad.", { kick: "tuterios_demo", youtube: "tuterios_demo", tiktok: "tuterios_demo" }, ["pelota", "guantes", "botines", "botella", "mouse", "monitor", "remera", "alfajores", "microfono"]],
  ["djroma", "Roma DJ", "Música", "#BE185D", "1470225620780-dba8ba36b745", "1459749411175-04bf5292ceea", "Sets en vivo todos los viernes. Descubro música nueva con ustedes y armo la lista en directo.", { kick: "romadj_demo", instagram: "romadj_demo", tiktok: "romadj_demo" }, ["aurisestudio", "vinilo", "parlante", "barrasled", "gorra", "tablet", "cafe", "mochila"]],
  ["nicobrasa", "Nico Brasa", "Lifestyle", "#C2410C", "1592837613828-4b65deb44f15", "1503453776591-b4548af666a2", "Cocina casera sin vueltas. Si se quema, también sale en cámara.", { youtube: "nicobrasa_demo", instagram: "nicobrasa_demo", tiktok: "nicobrasa_demo" }, ["mate", "taza", "bombones", "camara", "arodeluz", "botella", "planta", "vela", "cafe"]],
  ["valesuena", "Vale Suena", "Música", "#0E7490", "1578275787710-b717b7494f84", "1567663711269-0351025d18a8", "Canciones propias, versiones a pedido y clases abiertas de guitarra los miércoles.", { kick: "valesuena_demo", youtube: "valesuena_demo" }, ["guitarra", "microfono", "aurisestudio", "lampara", "vinilo", "taza", "buzo"]],
  ["julirueda", "Juli Rueda", "Entretenimiento", "#1D4ED8", "1510488826999-456298dbb023", "1668105998033-334cfb202a66", "Skate, calle y charlas desde la vereda. Transmito en movimiento cuando el clima acompaña.", { kick: "julirueda_demo", tiktok: "julirueda_demo", instagram: "julirueda_demo" }, ["zapas", "gorra", "mochila", "camara", "remera", "botella", "reloj", "alfajores"]],
  ["caroenforma", "Caro en Forma", "Lifestyle", "#A21CAF", "1599901860904-17e6ed7083a0", "1613578519724-22fdb5d06388", "Movilidad y yoga para gente que pasa el día sentada. Clases cortas a la mañana.", { youtube: "caroenforma_demo", instagram: "caroenforma_demo" }, ["yoga", "botella", "reloj", "vela", "parlante", "planta", "tablet"]],
  ["morapixel", "Mora Pixel", "Gaming", "#B91C1C", "/img/morapixel", "/img/portada-rosa", "Speedruns, retro y desafíos imposibles. Perdemos mucho, nos reímos más.", { kick: "morapixel_demo", youtube: "morapixel_demo" }, ["headset", "joystick", "monitor", "teclado", "silla", "mesa", "buzo", "bombones"]],
  ["benjaclutch", "Benja Clutch", "Gaming", "#1D4ED8", "/img/benjaclutch", "1603481588273-2f908a9a7a1b", "Shooters tácticos, análisis de jugadas y partidas con la comunidad todas las noches.", { kick: "benjaclutch_demo", youtube: "benjaclutch_demo" }, ["atajos", "microfono", "headset", "mouse", "monitor", "silla", "mochila", "cafe"]],
];

const points: Point[] = ([
  ["p1", "Punto Norte 01", "Locker", "Zona Norte", "Todos los días, 24 h", 1, 1, 26, 18], ["p2", "Punto Norte 02", "Correo", "Zona Norte", "Lunes a viernes, 9 a 18 h", 0, 0, 44, 12],
  ["p3", "Punto Norte 03", "Comercio", "Zona Norte", "Lunes a sábados, 10 a 21 h", 1, 1, 61, 22], ["p4", "Punto Centro 01", "Locker", "Centro", "Todos los días, 24 h", 1, 1, 50, 42],
  ["p5", "Punto Centro 02", "Comercio", "Centro", "Lunes a sábados, 9 a 20 h", 0, 1, 36, 47], ["p6", "Punto Centro 03", "Correo", "Centro", "Lunes a viernes, 8 a 17 h", 0, 0, 66, 48],
  ["p7", "Punto Oeste 01", "Centro logístico", "Zona Oeste", "Lunes a sábados, 8 a 20 h", 0, 1, 13, 44], ["p8", "Punto Oeste 02", "Locker", "Zona Oeste", "Todos los días, 6 a 24 h", 1, 1, 20, 66],
  ["p9", "Punto Sur 01", "Comercio", "Zona Sur", "Lunes a domingos, 9 a 22 h", 1, 1, 42, 74], ["p10", "Punto Sur 02", "Correo", "Zona Sur", "Lunes a viernes, 9 a 18 h", 0, 0, 58, 84],
  ["p11", "Punto Sur 03", "Centro logístico", "Zona Sur", "Lunes a viernes, 7 a 19 h", 0, 0, 74, 72], ["p12", "Punto Este 01", "Locker", "Zona Este", "Todos los días, 24 h", 1, 1, 82, 34],
] as const).map(([id, name, kind, zone, hours, late, weekend, x, y]) => ({ id, name, kind, zone, hours, late: !!late, weekend: !!weekend, x, y, active: true }));

const fans = ["Santi", "Mica", "Fede", "Agus", "Pili", "Lauti", "Cande", "Nahue", "Flor", "Bruno", "Martu", "Ema", "Ro", "Tomi", "Sol", "Dante"];
const msgs = ["¡Gracias por la compañía de todas las noches!", "Para que el próximo directo suene mejor.", "Te lo merecés. Abrazo desde el chat.", "Feliz cumple atrasado.", "Lo vi en tu lista y no me pude resistir.", "Por los directos que me salvaron el invierno.", ""];
const thx = ["¡Lo estrené en el directo de ayer, gracias!", "No lo puedo creer. Ya está en uso.", "Gracias de corazón, me alegraste la semana.", "Llegó impecable. ¡Mirá el próximo vivo!"];

/** Versión real: arranca vacía. Los porcentajes son un punto de partida y no se usan hasta abrir las compras. */
export const blank = (now: number): DB => ({
  v: VERSION, seededAt: now, users: [], creators: [], wishes: [], merchants: [], products: [], orders: [], claims: [], points: [], campaigns: [], leads: [], reports: [], notices: [], alerts: [], audit: [], media: [], asks: [], gifts: [], checks: [],
  finance: { service: 9, shipCharge: 0, shipCost: 0, processing: 6, tax: 21, returns: 1.5, sponsorship: 0, allowNegative: false },
});

export function seed(now: number): DB {
  const r = rng(77), pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const finance: DB["finance"] = { service: 9, shipCharge: 5900, shipCost: 5200, processing: 6, tax: 21, returns: 1.5, sponsorship: 0, allowNegative: false };
  const merchants = [
    { id: "nodo", name: "Nodo Digital", about: "Tecnología y audio", commission: 9 }, { id: "respawn", name: "Tienda Respawn", about: "Gaming y setup", commission: 10 },
    { id: "potrero", name: "Potrero Deportes", about: "Fútbol y deportes", commission: 11 }, { id: "tramo", name: "Tramo", about: "Indumentaria y objetos", commission: 12 }, { id: "almacen", name: "Almacén Sur", about: "Alimentos y casa", commission: 12 },
  ];
  const prods: Product[] = products.map(([id, name, cat, price, photo, merchantId, variants, desc]) => ({ id, name, cat, price, photo: pic(photo), merchantId, variants, desc, stock: 8 + Math.floor(r() * 40), active: true }));
  const wave = (base: number, n = 8) => Array.from({ length: n }, (_, i) => Math.round(base * (0.62 + i * 0.055 + r() * 0.22)));

  const cs: Creator[] = creators.map(([handle, name, niche, accent, av, cv, bio, socials], i) => ({
    handle, name, niche, accent, avatar: pic(av), cover: pic(cv), bio, socials, pointId: points[(i * 5) % 12].id,
    privacy: { showThanks: true, showGifters: true, acceptMessages: true }, alert: { key: `demo-${handle}`, color: accent, style: "tarjeta", seconds: 7, showMessage: true },
    visits: wave(2600 - i * 210), demo: true,
  }));
  const campaigns: Campaign[] = [
    { id: "k1", sponsorId: "brio", name: "Setup gamer", status: "activa", budget: 3000000, spent: 0, pct: 30, products: ["auris", "teclado", "mouse"], handles: ["lunavera", "tuterios", "morapixel", "benjaclutch"], impressions: wave(18400), clicks: wave(1180) },
    { id: "k2", sponsorId: "brio", name: "Setup de invierno", status: "finalizada", budget: 900000, spent: 0, pct: 20, products: ["barrasled", "arodeluz"], handles: ["lunavera", "djroma"], impressions: [9200, 11800, 12400, 9900, 0, 0, 0, 0], clicks: [510, 690, 720, 480, 0, 0, 0, 0] },
  ];

  const orders: Order[] = [];
  let n = 0;
  const add = (handle: string, productId: string, ago: number, status: Status) => {
    const p = prods.find((x) => x.id === productId)!, m = merchants.find((x) => x.id === p.merchantId)!, c = cs.find((x) => x.handle === handle)!;
    const at = now - ago, k = campaigns.find((x) => x.products.includes(productId) && x.handles.includes(handle) && (x.id === "k1" ? ago < 40 * D : ago > 30 * D));
    const q = split(finance, p.price, m.commission, k ? Math.round((p.price * k.pct) / 100) : 0);
    if (k) k.spent += q.costs.sponsor;
    const flow = FLOW.slice(0, (FLOW as readonly string[]).includes(status) ? FLOW.indexOf(status as never) + 1 : 5);
    const events: Order["events"] = flow.map((s, i) => ({ s, at: Math.min(now, at + [0, 0.05, 6, 30, 80, 110][i] * H) }));
    if (!(FLOW as readonly string[]).includes(status)) events.push({ s: status, at: Math.min(now, at + 100 * H) });
    n++;
    const show = r() > 0.2, id = `demo-${n}`, claimed = status === "incidencia";
    orders.push({
      id, code: `RL-${(48211 + n * 137).toString()}`, token: `demo-pedido-${handle}-${String(n).padStart(3, "0")}`, handle, productId, variant: p.variants[0] ?? "", merchantId: p.merchantId,
      costs: q.costs, commission: q.commission, margin: q.margin, campaignId: k?.id ?? null, fan: { name: pick(fans), email: `fan${n}@example.com`, showName: show }, message: pick(msgs), flagged: null, hidden: false,
      status, events, pointId: c.pointId!, pickup: status === "disponible" ? String(100000 + ((n * 7919) % 900000)) : null, thanks: status === "retirado" && r() > 0.45 ? pick(thx) : null, demo: true,
    });
    return claimed ? id : id;
  };
  cs.forEach((c, i) => { const count = [30, 24, 18, 16, 13, 12, 10, 12, 11][i]; for (let j = 0; j < count; j++) add(c.handle, pick(prods).id, (12 + Math.pow(r(), 1.25) * 43) * D, "retirado"); });
  add("lunavera", "barrasled", 5 * H, "pagado"); add("lunavera", "buzo", 26 * H, "preparando"); add("lunavera", "mouse", 60 * H, "en_camino");
  add("lunavera", "auris", 96 * H, "disponible"); add("lunavera", "arodeluz", 120 * H, "disponible"); const bad = add("lunavera", "parlante", 150 * H, "incidencia");
  add("lunavera", "teclado", 8 * D, "retirado"); add("tuterios", "mouse", 3 * D, "en_camino"); add("tuterios", "pelota", 20 * H, "pagado"); add("djroma", "aurisestudio", 5 * D, "disponible"); add("nicobrasa", "taza", 30 * H, "preparando"); add("morapixel", "mouse", 8 * H, "pagado");
  orders.sort((a, b) => b.events[0].at - a.events[0].at);

  const wishes = creators.flatMap(([handle, , , , , , , , w]) => w.map((productId, i) => {
    const got = orders.filter((o) => o.handle === handle && o.productId === productId && o.events[0].at > now - 21 * D).length;
    const full = i === w.length - 1;
    return { id: `w-${handle}-${productId}`, handle, productId, got: full ? Math.max(1, got) : got, max: full ? Math.max(1, got) : got + (["auris", "teclado", "mouse", "cafe"].includes(productId) ? 2 : 1), featured: i < 3, note: handle === "lunavera" && i === 0 ? "El mío pierde la barra espaciadora en pleno directo." : "" };
  }));

  return {
    v: VERSION, seededAt: now, finance, merchants, products: prods, creators: cs, wishes, orders, points, campaigns, leads: [], alerts: [], media: [], asks: [], gifts: [], checks: [],
    users: [
      ...cs.map((c) => ({ id: `u-${c.handle}`, email: `${c.handle}@demo.example`, name: c.name, role: "creador" as const, ref: c.handle })),
      { id: "u-comercio", email: "comercio@demo.example", name: "Tienda Respawn", role: "comercio", ref: "respawn" }, { id: "u-almacen", email: "almacen@demo.example", name: "Almacén Sur", role: "comercio", ref: "almacen" },
      { id: "u-sponsor", email: "sponsor@demo.example", name: "Brío", role: "sponsor", ref: "brio" }, { id: "u-admin", email: "admin@demo.example", name: "Equipo Regaloot", role: "admin", ref: "admin" },
    ],
    claims: [{ id: "c-demo", orderId: bad, reason: "danado", by: "creador", detail: "El vaso llegó rajado adentro de la caja.", photos: [], want: "cambio", status: "abierto", events: [{ s: "abierto", at: now - 10 * H }] }],
    reports: [{ id: "r-demo", handle: "julirueda", reason: "El enlace de una red social no funciona.", at: now - 30 * H, status: "abierto" }],
    notices: [
      { id: "n1", handle: "lunavera", text: "Auriculares inalámbricos: ya podés retirarlos.", href: "/panel/regalos", at: now - 16 * H, read: false },
      { id: "n2", handle: "lunavera", text: "Te regalaron Taza de cerámica.", href: "/panel/regalos", at: now - 5 * H, read: false },
    ],
    audit: [{ id: "a1", at: now, actor: "sistema", action: "Base de demostración creada", target: "Regaloot" }],
  };
}
