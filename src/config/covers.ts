/** Portadas y fotos de perfil para quien todavía no subió las suyas. */
export const covers = ["/img/portada-luna", "/img/portada-violeta", "/img/portada-rosa", "/img/portada-futbol", "photo-1603481588273-2f908a9a7a1b", "photo-1522778119026-d647f0596c20", "photo-1470229722913-7c0e2dbbafd3", "photo-1598488035139-bdbb2231ce04", "photo-1571266028243-d220c6a7edbf", "photo-1554997433-8e233c02c751"];
export const avatars = ["photo-1589903308904-1010c2294adc", "photo-1575361204480-aadea25e6e68", "photo-1558098329-a11cff621064", "photo-1612287230202-1ff1d85d1bdf", "photo-1609061801093-1b7a8a574c69", "photo-1784475845364-f9cbad75ffd8"];
export const accents = ["#FFD60A", "#BE185D", "#1D4ED8", "#0E7490", "#15803D", "#C2410C", "#B91C1C", "#7C3AED"];
/** El verde de la marca anterior quedó guardado en perfiles viejos: se muestra con el color actual. */
export const tone = (c: string) => (c.toUpperCase() === "#53FC18" ? accents[0] : c);
