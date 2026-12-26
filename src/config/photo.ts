const sizes = [480, 960, 1600];
/** Única puerta de las fotos: propias (/img, ver scripts/imagenes.mjs), banco de la demo o subidas a la app. */
export const src = (p: string, w = 1400) => (p.startsWith("photo-") ? `https://images.unsplash.com/${p}?auto=format&fit=crop&w=${w}&q=80` : p.startsWith("/img/") ? `${p}-${sizes.find((s) => s >= w) ?? 1600}.webp` : p);
