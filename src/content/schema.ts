import { z } from "zod";

/**
 * Esquemas del contenido. Validan la ESTRUCTURA en cualquier modo.
 * Las reglas que solo aplican a producción (sin pendientes, archivos
 * presentes, aprobación vigente) viven en rules.ts.
 *
 * Convención: un dato que el equipo aún no entrega se escribe como
 * "PENDIENTE" o como un texto que contenga "PENDIENTE" (p. ej.
 * "PENDIENTE: confirmar cargo"). En producción cualquiera de los dos bloquea.
 */

export const PENDIENTE = "PENDIENTE";
const pendiente = z.literal(PENDIENTE);

const texto = z.string().trim().min(1, "No puede estar vacío");

/** Texto que, si se captura, no excede `max` caracteres. */
const textoCorto = (max: number) => texto.max(max, `Máximo ${max} caracteres`);

const httpsUrl = z.url({
  protocol: /^https$/,
  hostname: z.regexes.domain,
  error: "Debe ser una URL https:// válida",
});

const urlOPendiente = z.union([pendiente, httpsUrl]);

/**
 * Enlace a una fuente externa. Acepta http porque varios sitios oficiales
 * (congresos, Gobernación) no sirven https; es un enlace saliente, no un
 * recurso que cargue la página.
 */
const fuenteUrl = z.url({
  protocol: /^https?$/,
  hostname: z.regexes.domain,
  error: "Debe ser una URL http:// o https:// válida",
});

/**
 * Estado de verificación de un dato. En producción todo debe estar
 * verificado (rules.ts). `fuentes` documenta de dónde salió el dato; no se
 * muestra en la página salvo en Acciones, que tiene su propia fuente visible.
 */
const verificacion = {
  verificado: z.boolean(),
  fuentes: z.array(fuenteUrl).optional(),
  /** Nota interna para quien verifica. No se publica. */
  notaVerificacion: textoCorto(300).optional(),
};

const fecha = z.union([pendiente, z.iso.date({ error: "Fecha en formato AAAA-MM-DD" })]);

const anioActual = new Date().getUTCFullYear();
const anio = z.union([
  pendiente,
  z.int().min(1950, "Año fuera de rango").max(anioActual + 1, "Año fuera de rango"),
]);

/** URL https cuyo dominio es `dominio` o un subdominio suyo. */
const redSocial = (dominio: string) =>
  z.union([
    pendiente,
    httpsUrl.refine((u) => {
      const host = new URL(u).hostname.toLowerCase();
      return host === dominio || host.endsWith(`.${dominio}`);
    }, `Debe ser una URL de ${dominio}`),
  ]);

const archivoFoto = z.union([
  pendiente,
  z
    .string()
    .refine((a) => !/[\\/]/.test(a), {
      message:
        "Escribe solo el nombre del archivo, sin carpetas: copia la foto a content/fotos/ y pon, por ejemplo, \"1.jpg\"",
    })
    .refine((a) => /[\\/]/.test(a) || /^[a-z0-9][a-z0-9._-]*\.(jpe?g|png|webp|avif)$/.test(a), {
      message:
        "Nombre de archivo en content/fotos/: minúsculas, números, '.', '-', '_' y extensión jpg, png, webp o avif",
    }),
]);

export const autorizacionSchema = z.strictObject({
  otorgadaPor: textoCorto(160),
  fecha,
  referencia: textoCorto(300),
});

const fotoBase = z.strictObject({
  archivo: archivoFoto,
  alt: textoCorto(250),
  credito: textoCorto(160),
  autorizacion: autorizacionSchema,
});

const altDescriptivo = <T extends { archivo: string; alt: string }>(f: T) =>
  f.archivo === PENDIENTE || f.alt.toLowerCase() !== f.archivo.toLowerCase();
const errorAlt = {
  message: "El texto alternativo debe describir la foto, no repetir el nombre del archivo",
  path: ["alt"],
};

export const fotoSchema = fotoBase.refine(altDescriptivo, errorAlt);

/** Foto de la galería: además cuenta qué estaba pasando. */
export const fotoGaleriaSchema = fotoBase
  .extend({
    /** Pie visible: qué ocurre y dónde (p. ej. "Recorrido con vecinos de la colonia X"). */
    pie: textoCorto(160).optional(),
    fecha: fecha.optional(),
  })
  .refine(altDescriptivo, errorAlt);

/** Dominios que nunca pueden ser la dirección de este sitio. */
const REDES = ["facebook.com", "instagram.com", "x.com", "twitter.com", "tiktok.com", "youtube.com", "wa.me", "linktr.ee"];

/**
 * Dirección propia de la landing (dominio raíz). De ella salen la URL canónica,
 * og:url y la imagen para compartir; si apuntara a otra página, las redes no
 * encontrarían la imagen.
 */
const urlDelSitio = z.union([
  pendiente,
  httpsUrl
    .refine((u) => {
      const host = new URL(u).hostname.toLowerCase();
      return !REDES.some((d) => host === d || host.endsWith(`.${d}`));
    }, "Debe ser la dirección de esta landing (p. ej. https://marcopoloaguirre.mx), no una red social. Las redes van en redes.json")
    .refine((u) => {
      const url = new URL(u);
      return url.pathname === "/" && url.search === "" && url.hash === "";
    }, "Solo el dominio, sin rutas ni parámetros (p. ej. https://marcopoloaguirre.mx)"),
]);

export const sitioSchema = z.strictObject({
  url: urlDelSitio,
  titulo: textoCorto(70),
  descripcion: textoCorto(200),
});

export const perfilSchema = z.strictObject({
  nombre: textoCorto(40),
  apellidos: textoCorto(60),
  cargo: textoCorto(120),
  foto: fotoSchema,
  ...verificacion,
});

const contarPalabras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export const biografiaSchema = z.strictObject({
  texto: texto.refine((t) => contarPalabras(t) <= 120, "La biografía debe tener 120 palabras o menos"),
  /** Estudios, del más reciente al más antiguo. Opcional. */
  formacion: z
    .array(
      z.strictObject({
        grado: textoCorto(120),
        institucion: textoCorto(160),
        periodo: textoCorto(20),
      }),
    )
    .optional(),
  ...verificacion,
});

export const cargoSchema = z
  .strictObject({
    inicio: anio,
    fin: z.union([anio, z.literal("actual")]),
    cargo: textoCorto(160),
    partido: textoCorto(80),
    /** Contexto público que se muestra bajo el partido (p. ej. un cambio de bancada). */
    nota: textoCorto(200).optional(),
    ...verificacion,
  })
  .refine(
    (c) => typeof c.inicio !== "number" || typeof c.fin !== "number" || c.fin >= c.inicio,
    { message: "El año de fin no puede ser anterior al de inicio", path: ["fin"] },
  );

export const trayectoriaSchema = z.strictObject({
  items: z.array(cargoSchema).min(1, "Captura al menos un cargo"),
});

export const ROLES = ["autor", "coautor", "voto", "otro"] as const;

export const TIPOS_FECHA = ["accion", "publicacion", "documento"] as const;

export const accionSchema = z
  .strictObject({
    fecha,
    /** Qué fecha es: la del hecho, la de la nota que lo publica o la del documento. */
    fechaTipo: z.enum(TIPOS_FECHA).optional(),
    titulo: textoCorto(140),
    descripcion: textoCorto(600),
    rol: z.union([pendiente, z.enum(ROLES)]),
    /** Obligatorio con rol "otro"; opcional con "voto" (p. ej. "a favor"). */
    rolDetalle: textoCorto(80).optional(),
    fuente: z.strictObject({
      nombre: textoCorto(120),
      url: z.union([pendiente, fuenteUrl]),
    }),
    ...verificacion,
  })
  .refine((a) => a.rol !== "otro" || a.rolDetalle !== undefined, {
    message: 'Con rol "otro" hay que describir la participación en rolDetalle',
    path: ["rolDetalle"],
  });

export const accionesSchema = z.strictObject({
  items: z.array(accionSchema).min(1, "Captura al menos una acción"),
});

export const galeriaSchema = z.strictObject({
  /** Frase breve bajo el título que da contexto al conjunto de fotos. */
  descripcion: textoCorto(240).optional(),
  /** Se muestran en este orden en la tira de la galería. */
  fotos: z.array(fotoGaleriaSchema).min(1, "Captura al menos una foto"),
});

const red = (dominio: string) => z.strictObject({ url: redSocial(dominio), ...verificacion });

export const redesSchema = z.strictObject({
  facebook: red("facebook.com"),
  instagram: red("instagram.com"),
});

export const legalSchema = z.strictObject({
  responsable: textoCorto(160),
  fuentePago: textoCorto(200),
  avisoLegal: textoCorto(1200),
  aprobacion: z.strictObject({
    aprobadoPor: textoCorto(160),
    fecha,
    /** Salida de `npm run content:hash` para la versión aprobada. */
    contenidoHash: z.union([pendiente, z.string().regex(/^[a-f0-9]{64}$/, "Hash sha256 inválido")]),
  }),
});

export const contenidoSchema = z.strictObject({
  sitio: sitioSchema,
  perfil: perfilSchema,
  biografia: biografiaSchema,
  trayectoria: trayectoriaSchema,
  acciones: accionesSchema,
  galeria: galeriaSchema,
  redes: redesSchema,
  legal: legalSchema,
});

export type Contenido = z.infer<typeof contenidoSchema>;
export type Foto = z.infer<typeof fotoSchema>;
export type FotoGaleria = z.infer<typeof fotoGaleriaSchema>;
export type Accion = z.infer<typeof accionSchema>;

/** Nombre de cada archivo en content/ y la clave que ocupa en Contenido. */
export const ARCHIVOS = {
  sitio: "sitio.json",
  perfil: "perfil.json",
  biografia: "biografia.json",
  trayectoria: "trayectoria.json",
  acciones: "acciones.json",
  galeria: "galeria.json",
  redes: "redes.json",
  legal: "legal.json",
} as const satisfies Record<keyof Contenido, string>;
