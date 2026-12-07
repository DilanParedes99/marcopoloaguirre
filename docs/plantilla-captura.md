# Plantilla de captura de contenido

Llena una copia de esta plantilla y entrégala a quien mantiene el sitio. Cada
respuesta va a un campo de `content/*.json`. **No inventes datos**: si algo no
está confirmado, escribe `PENDIENTE`. El sitio no se publica mientras quede uno.

Reglas generales:

- Fechas en formato `AAAA-MM-DD` (ej. `2026-03-12`).
- Enlaces completos que empiecen con `https://` (las fuentes oficiales pueden ser `http://`).
- Cada dato público debe poder comprobarse con una fuente.
- **No uses otros marcadores** (como «MPA:» o «SED:») en lugar de `PENDIENTE`: el
  candado de producción solo detecta `PENDIENTE`, y cualquier otro texto se
  publica tal cual.
- Cargos, acciones y redes llevan `verificado` (`true` o `false`) y la lista de
  `fuentes` con que se comprobó. Marca `true` solo cuando lo confirmaste en la
  fuente; si la `notaVerificacion` dice «confirmar…», actualízala o bórrala.

## 1. Portada (`perfil.json`)

| Campo | Respuesta |
|---|---|
| Cargo actual (texto exacto, máx. 120 caracteres). Propuesta: "Diputado local · Distrito 10, Morelia" | |
| Foto de portada: nombre del archivo | |
| Foto de portada: descripción para personas que no ven la imagen (qué se ve, no "foto de") | |
| Foto de portada: crédito (autor de la foto) | |
| Foto de portada: quién autorizó su uso, fecha y referencia del documento | |

## 2. Biografía (`biografia.json`)

Unas 50 palabras (máximo 120). Solo hechos comprobables; sin propuestas ni
llamados al voto.

> 

## 3. Trayectoria (`trayectoria.json`), un renglón por cargo

| Año de inicio | Año de fin (o "actual") | Cargo | Partido | Nota pública (opcional) | Fuente(s) | ¿Verificado? |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |
| | | | | | | |

## 4. Acciones (`acciones.json`), una tabla por acción

| Campo | Respuesta |
|---|---|
| Fecha | |
| Título (máx. 140 caracteres) | |
| Descripción (máx. 600 caracteres) | |
| Participación: autor, coautor, voto u otro | |
| Detalle de participación (obligatorio si es "otro"; ej. "a favor" si es voto) | |
| Nombre de la fuente (ej. "Gaceta Parlamentaria, 12-mar-2026") | |
| Enlace a la fuente (`https://…`) | |
| ¿Verificado en la fuente? (sí/no) | |

## 5. Galería (`galeria.json`)

Frase de introducción bajo el título (máx. 240 caracteres; opcional):

> 

Una fila por foto, en el orden en que deben aparecer en la tira de la galería:
pon primero las que mejor muestren el trabajo con la gente.

| Archivo | Pie: qué ocurre y dónde (opcional) | Fecha (opcional) | Descripción para quien no ve la imagen | Crédito | Autorizó | Fecha de autorización | Referencia del documento |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

- Entrega las fotos originales (JPG o PNG, al menos 2000 px de lado mayor) con
  nombres en minúsculas y sin espacios, por ejemplo `informe-2026.jpg`.
- La descripción debe corresponder a **esa** foto; no repitas la de otra.
- La referencia de la autorización es un documento comprobable (oficio, correo
  con fecha, número de expediente), no el nombre de quien autorizó.
- El brief no permite logos partidistas: revisa chalecos, gorras y mantas.

## 6. Redes sociales (`redes.json`)

| Red | Enlace al perfil oficial |
|---|---|
| Facebook (`https://www.facebook.com/…`) | |
| Instagram (`https://www.instagram.com/…`) | |

## 7. Datos legales (`legal.json` y `sitio.json`)

| Campo | Respuesta |
|---|---|
| Responsable del sitio (nombre completo) | |
| Fuente de pago (quién paga el sitio, nombre completo) | |
| Texto del aviso legal (revisado por el jurídico) | |
| Dirección web definitiva | `https://www.marcopoloaguirre.com` (ya configurada) |
| Descripción para buscadores (máx. 200 caracteres) | |

## 8. Aprobación (la registra solo quien aprueba)

Se hace **al final**, después de revisar la vista previa completa, siempre desde
la última versión del repositorio:

1. `git pull`
2. `npm run content:hash` imprime la huella del contenido.
3. En `content/legal.json` → `aprobacion`, escribe tu **nombre completo**, la
   fecha de hoy (`AAAA-MM-DD`) y esa huella. La fecha se publica como
   «Última actualización».
4. `npm run content:check` debe decir `Contenido válido (modo production)`.
5. Commit y push a `main` desde tu equipo (no desde la web de GitHub).

Si después cambia cualquier texto o foto, la huella deja de coincidir y la
publicación se bloquea hasta volver a aprobar. Mientras tanto sigue en línea la
última versión aprobada. Detalles en `docs/publicacion.md`.
