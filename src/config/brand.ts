/** Marca. Cambiá esto (y los tokens de globals.css) para rebrandear toda la app. */
export const brand = {
  name: "Regaloot",
  domain: "regaloot.com.ar",
  slogan: "Tu comunidad te cuida, nosotros también.",
  sloganIntl: "Real gifts. Private address.",
  /** Poné tu archivo en /public/marca/ y escribí la ruta, por ejemplo "/marca/logo.svg". Con null se usa el isotipo provisorio. */
  logoSrc: null as string | null,
  /** Etiqueta al lado del nombre. Dejala vacía ("") para sacarla. */
  stage: "Beta",
  color: "#FFD60A",
  dark: "#0A0A0A",
};

/** Palabras que no pueden ser nombre de usuario porque son rutas de la app. */
export const reserved = ["admin", "alerta", "api", "ayuda", "clave", "comercio", "crear", "explorar", "icono", "ingresar", "legales", "marcas", "offline", "panel", "pedido", "pedir", "presentacion", "producto", "regalo", "regaloot", "soporte", "sponsor"];
