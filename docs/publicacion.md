# Publicación, reversión y despublicación

Guía operativa del sitio `https://www.marcopoloaguirre.com`. Para el contenido y
la aprobación legal, ver también `docs/plantilla-captura.md`.

## Cómo está montado

```
GitHub (DilanParedes99/marcopoloaguirre)
  └─ rama main ──────────► Vercel, proyecto «marcopoloaguirre» (producción)
  └─ cualquier otra rama ─► Vercel, vista previa protegida (noindex)

Cloudflare (DNS de marcopoloaguirre.com, modo «DNS only»)
  ├─ marcopoloaguirre.com      CNAME → <valor que indica Vercel>.vercel-dns-017.com
  ├─ www.marcopoloaguirre.com  CNAME → el mismo valor
  └─ _vercel                   TXT   → verificación del dominio en Vercel

Vercel → Settings → Domains
  ├─ www.marcopoloaguirre.com  → Production (principal)
  └─ marcopoloaguirre.com      → 308 a www.marcopoloaguirre.com
```

- **No hay servidor ni base de datos:** Vercel sirve los archivos estáticos de
  `out/`. No hay variables de entorno ni secretos en el proyecto.
- **El build de producción tiene un candado:** falla, y por lo tanto no publica,
  si queda algún `PENDIENTE`, si hay un dato con `verificado: false` o si
  `legal.aprobacion.contenidoHash` no coincide con el contenido actual. Mientras
  un build falla, sigue en línea el último despliegue que sí pasó.

### Configuración del proyecto en Vercel

| Ajuste | Valor |
|---|---|
| Framework | Next.js |
| Build Command | predeterminado (`npm run build`) |
| Node.js Version | 22.x (el `package.json` la fuerza de todos modos) |
| Production Branch | `main` |
| Environment Variables | ninguna (nunca `CONTENT_SOURCE` ni `CONTENT_MODE` en Production) |
| Deployment Protection | Vercel Authentication para las previews |
| Vercel Toolbar, Web Analytics, Speed Insights | apagados (el brief prohíbe analítica) |

En Cloudflare, los registros de Vercel deben quedar en **DNS only** (nube gris).
Con el proxy activo, Vercel no puede emitir el certificado HTTPS.

## Cambiar contenido y publicarlo

1. **Trae la última versión.** Así se evita aprobar una copia vieja, que es lo
   que hizo fallar el build del 2-dic-2026.
   ```bash
   git pull
   ```
2. **Edita** `content/*.json`. Las fotos van en `content/fotos/`, con nombre en
   minúsculas y sin carpetas.
3. **Revisa en local:**
   ```bash
   npm run dev
   ```
   Si una foto no se ve, corre `npm run diagnostico`.
4. **Opcional:** sube los cambios a una rama distinta de `main` para revisarlos en
   una vista previa de Vercel protegida.
5. **Aprueba.** Solo quien aprueba hace este paso, después de revisar todo:
   ```bash
   npm run content:hash
   ```
   Copia el valor en `content/legal.json` → `aprobacion`, junto con tu nombre
   completo y la fecha de hoy (`AAAA-MM-DD`). Si cambias la fecha o el nombre
   después, vuelve a calcular el hash.
6. **Comprueba que producción pasaría:**
   ```bash
   npm run content:check
   ```
   Debe decir `Contenido válido (modo production)`.
7. **Publica:** commit y push a `main`. No edites `legal.json` desde la web de
   GitHub: así es fácil firmar un contenido distinto al que llega a `main`.
8. **Verifica** con la lista del siguiente apartado.

Los cambios **solo de código** (componentes, estilos) no tocan el hash y no
requieren volver a aprobar.

## Verificar después de publicar

```bash
curl -I https://www.marcopoloaguirre.com/
```
Debe responder `200` e incluir `strict-transport-security`,
`content-security-policy` (con `frame-ancestors 'none'`),
`x-content-type-options: nosniff`, `referrer-policy` y `permissions-policy`.

```bash
curl -I https://marcopoloaguirre.com/
```
Debe responder `308` con `location: https://www.marcopoloaguirre.com/`.

- `https://www.marcopoloaguirre.com/robots.txt` permite indexar e incluye `Sitemap:`.
- `https://www.marcopoloaguirre.com/cualquier-cosa/` muestra la 404 en español.
- En el navegador (F12 → Console) no aparecen errores ni avisos de
  «Content Security Policy».
- Para refrescar la tarjeta al compartir en Facebook y WhatsApp, pega la URL en el
  [Sharing Debugger de Facebook](https://developers.facebook.com/tools/debug/)
  y pulsa «Scrape Again».

## Revertir (volver a la versión anterior)

### Rápido, sin tocar el código: Instant Rollback

1. En Vercel: proyecto → **Deployments**.
2. Busca el último despliegue de **Production** que estaba bien.
3. Menú `⋯` → **Instant Rollback**. En segundos, el dominio sirve esa versión.

Notas:
- Según el plan de Vercel, puede que solo se permita volver al despliegue de
  producción **inmediatamente anterior**. Si necesitas uno más antiguo, usa la
  opción de git.
- Tras un rollback, Vercel deja de asignar el dominio automáticamente a los
  despliegues nuevos hasta que vuelvas a promover uno a producción (botón
  *Undo Rollback* o *Promote to Production*). Después de corregir, revisa que el
  dominio apunte al despliegue correcto.

### Con git: deshacer el cambio en `main`

```bash
git revert <commit-con-el-error>
```
```bash
git push
```
`git revert` crea un commit nuevo que deshace el anterior, sin reescribir
historia. Si el commit revertido cambiaba contenido, el hash vuelve a coincidir
con la aprobación anterior solo si el contenido queda **idéntico** al aprobado.
Si no, hay que volver a aprobar (paso 5).

## Despublicar

De menor a mayor alcance:

| Necesidad | Qué hacer | Se puede deshacer |
|---|---|---|
| Quitar el sitio del dominio por un tiempo | Vercel → Settings → **Domains** → *Remove* en los dos dominios. El sitio deja de verse en `marcopoloaguirre.com` | Sí: volver a agregar los dominios (el DNS de Cloudflare no cambia) |
| Que tampoco se vea en `*.vercel.app` | Además, Vercel → Settings → **Deployment Protection** → proteger también producción (si tu plan lo permite) o borrar los despliegues de producción | Parcial |
| Retirarlo de Google | Google Search Console → **Removals** → solicitar la retirada de `https://www.marcopoloaguirre.com/` | Sí, al vencer la solicitud o al cancelarla |
| Apagar el dominio por completo | Cloudflare → DNS: borrar los dos CNAME | Sí: recrear los registros con los valores de Vercel |
| Eliminar el proyecto | Vercel → Settings → Advanced → **Delete Project** | **No**: se pierden despliegues y configuración (el código sigue en GitHub) |

Para un error de contenido urgente, lo más rápido es el **Instant Rollback**.
Para retirar el sitio por motivos legales, haz las tres primeras filas el mismo día.

## Problemas conocidos y su causa

| Síntoma | Causa | Solución |
|---|---|---|
| Build de Vercel: `contenidoHash: El contenido cambió después de la aprobación legal` | El hash se calculó sobre una versión distinta del contenido | `git pull`, `npm run content:hash`, actualizar `legal.json`, `npm run content:check`, push |
| Build de Vercel: `Dato pendiente` o `Dato sin verificar` | Queda un `PENDIENTE` o un `verificado: false` | Completar o verificar el dato y volver a aprobar |
| Dominio «Invalid Configuration» en Vercel | Los registros de Cloudflare no coinciden con los que pide Vercel, o el proxy está activo | Copiar los valores exactos de Vercel → Domains y dejar «DNS only» |
| Aviso de Node 26.x en el log | La versión del proyecto en Vercel no coincide con `engines` | Settings → Node.js Version → 22.x (no afecta al build) |
| Foto que no se ve en `npm run dev` | Nombre con carpetas o mayúsculas, o archivo que no llegó con el pull | `npm run diagnostico` |

## Mantenimiento

- **Dependencias:** las versiones están fijadas. Antes de actualizar Next, React o
  sharp, corre `npm test`, `npm run test:e2e` y `npm run lighthouse`. El CI de
  GitHub los corre en cada push.
- **Proyecto anterior (Quiniela):** antes de borrarlo, revisa su pestaña
  *Storage* y cualquier base de datos externa con datos de participantes. Decide
  qué conservar o eliminar según el aviso de privacidad con que se recogieron.
  Borrar el proyecto no siempre borra la base de datos.
- **Correo del dominio:** si nadie envía correos desde `@marcopoloaguirre.com`,
  agrega en Cloudflare los TXT `@` → `v=spf1 -all` y `_dmarc` →
  `v=DMARC1; p=reject;`, para impedir que se suplante al diputado por correo.
