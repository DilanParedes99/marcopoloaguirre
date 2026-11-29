# Prompt para Claude Code (diseño CONFIRMADO el 28-nov-2026)

```text
Crea en un repositorio nuevo una landing biográfica de una sola página
sobre Marco Polo Aguirre Chávez. Es informativa: sin llamados al voto,
promesas, encuestas, ataques, formularios, anuncios, analítica ni
cookies. Sin relación de código, datos, dominio o marca con la quiniela.

FASE 0 (antes de programar)
1. Revisa el contenido, hooks y permisos de estas skills de terceros y,
   con mi aprobación, instálalas solo en este proyecto:
   - npx impeccable install --providers=claude --scope=project
   - npx skills add emilkowalski/skills --agent claude-code
     (úsala solo para animación y acabado)
   No instales Taste Skill. Pídeme reiniciar la sesión si hace falta.
2. Presenta plan, supuestos y riesgos, y espera mi aprobación.
Si una skill contradice este diseño, prevalece este documento.

STACK
Next.js estable (App Router), TypeScript estricto, Tailwind,
output: "export", Cloudflare Workers Static Assets. Sin backend, base
de datos ni CMS. Imágenes compatibles con exportación estática.

DISEÑO APROBADO
Referencias visuales opcionales: docs/diseno/movil.html y
escritorio.html (son maquetas; no copies su código ni sus alturas).
- Fuente: Montserrat con next/font. 900 para nombre y títulos en
  mayúsculas; 400 para texto; 600/700 para énfasis.
- Colores: guinda #820D17 (60%), blanco #FFFFFF (30%), azul #031D2D
  (10%). Es guía por área de fondo: no fuerces alturas.
- Nunca guinda sobre azul ni azul sobre guinda.
- Sin lema, logos partidistas, contornos, inclinación, catedral, fuegos
  artificiales ni degradados.

SECCIONES (en este orden)
1. Nav, fondo blanco: "MPA" en guinda, enlaces en azul.
2. Portada, fondo blanco: "MARCO / POLO" en dos líneas, guinda;
   "Aguirre Chávez" y cargo en azul; foto.
   Cargo por confirmar: "Diputado local · Distrito 10, Morelia".
3. Biografía, fondo guinda, texto blanco.
4. Trayectoria, fondo guinda: año, cargo y partido; líneas blancas.
5. Acciones, fondo guinda: fecha, título, descripción, participación y
   fuente.
6. Galería, fondo guinda.
7. Redes sociales, fondo blanco: título guinda; botones Facebook e
   Instagram con borde azul.
8. Footer, fondo azul, texto blanco: nombre, responsable, fuente de
   pago, aviso legal y última actualización.

RESPONSIVE
- Móvil (<768 px; base 390): una columna; nombre ~68 px; foto debajo;
  menú "Biografía, Acciones, Redes"; galería de 2 columnas; título y
  botones de redes apilados.
- Escritorio (>=1024 px; base 1440): ancho máximo 1120 px; nombre
  ~128 px; portada en 2 columnas; biografía 1/3 título y 2/3 texto;
  trayectoria y acciones en 3 columnas; galería en 4; redes en una
  fila; footer en 2; menú con Biografía, Trayectoria, Acciones, Galería
  y Redes sociales.
- Tableta (768-1023 px): propón la adaptación en el plan.
- Sin desbordes desde 320 px. Escala el nombre con clamp().

CONTENIDO
- Separado de los componentes, en archivos tipados y validados con Zod.
- Cada acción lleva rol (autor, coautor, voto u otro) y URL de fuente.
- Cada foto lleva texto alternativo, crédito y autorización.
- No inventes datos ni URLs: usa "PENDIENTE".
- El build de producción falla si hay pendientes, faltan fuentes o no
  está marcada la aprobación legal.

CALIDAD
WCAG 2.2 AA, áreas táctiles >=44 px, foco visible sobre cada fondo,
respeta prefers-reduced-motion, Lighthouse móvil >=90, HTML semántico,
SEO y Open Graph, mínimo JavaScript, cabeceras de seguridad en _headers.

PUBLICACIÓN
No despliegues sin mi autorización. Vista previa con acceso restringido
(noindex no basta). Documenta cómo despublicar y revertir.

ENTREGA
Código, pruebas de validación de contenido, capturas a 390, 768 y
1440 px, README y plantilla para que el equipo capture la información.
```
