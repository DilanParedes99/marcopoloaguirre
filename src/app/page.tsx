import { contenido } from "../content/load.ts";
import type { Accion } from "../content/schema.ts";

// Entregable 1: estructura semántica mínima para comprobar que el contenido
// fluye de content/ a la página. El diseño llega en el entregable 2.

const ROL: Record<Exclude<Accion["rol"], "PENDIENTE">, string> = {
  autor: "Autor",
  coautor: "Coautor",
  voto: "Voto",
  otro: "Otro",
};

function participacion(a: Accion): string {
  if (a.rol === "PENDIENTE") return a.rol;
  return a.rolDetalle ? `${ROL[a.rol]} (${a.rolDetalle})` : ROL[a.rol];
}

export default function Page() {
  const { contenido: c, modo, fuente, pendientes } = contenido();

  return (
    <>
      {fuente === "demo" ? (
        <p role="note">
          Datos de prueba inventados para revisar el diseño. No es información real.
        </p>
      ) : modo === "preview" && (
        <p role="note">
          Vista previa: {pendientes.length} dato(s) pendiente(s). No publicar.
        </p>
      )}

      <nav aria-label="Secciones">
        <span>MPA</span>
        <ul>
          <li><a href="#biografia">Biografía</a></li>
          <li><a href="#trayectoria">Trayectoria</a></li>
          <li><a href="#acciones">Acciones</a></li>
          <li><a href="#galeria">Galería</a></li>
          <li><a href="#redes">Redes sociales</a></li>
        </ul>
      </nav>

      <main>
        <header>
          <h1>{c.perfil.nombre}</h1>
          <p>{c.perfil.apellidos}</p>
          <p>{c.perfil.cargo}</p>
        </header>

        <section id="biografia" aria-labelledby="t-biografia">
          <h2 id="t-biografia">Biografía</h2>
          <p>{c.biografia.texto}</p>
        </section>

        <section id="trayectoria" aria-labelledby="t-trayectoria">
          <h2 id="t-trayectoria">Trayectoria</h2>
          <ol>
            {c.trayectoria.items.map((t, i) => (
              <li key={i}>
                {t.inicio}–{t.fin}: {t.cargo} ({t.partido})
              </li>
            ))}
          </ol>
        </section>

        <section id="acciones" aria-labelledby="t-acciones">
          <h2 id="t-acciones">Acciones</h2>
          {c.acciones.items.map((a, i) => (
            <article key={i}>
              <p>{a.fecha}</p>
              <h3>{a.titulo}</h3>
              <p>{a.descripcion}</p>
              <p>Participación: {participacion(a)}</p>
              <p>
                Fuente:{" "}
                {a.fuente.url === "PENDIENTE" ? (
                  a.fuente.nombre
                ) : (
                  <a href={a.fuente.url} rel="noopener noreferrer">{a.fuente.nombre}</a>
                )}
              </p>
            </article>
          ))}
        </section>

        <section id="galeria" aria-labelledby="t-galeria">
          <h2 id="t-galeria">Galería</h2>
          <ul>
            {c.galeria.fotos.map((f, i) => (
              <li key={i}>{f.alt} — {f.credito}</li>
            ))}
          </ul>
        </section>

        <section id="redes" aria-labelledby="t-redes">
          <h2 id="t-redes">Redes sociales</h2>
          <ul>
            <li>{c.redes.facebook === "PENDIENTE" ? "Facebook: PENDIENTE" : <a href={c.redes.facebook} rel="noopener noreferrer">Facebook</a>}</li>
            <li>{c.redes.instagram === "PENDIENTE" ? "Instagram: PENDIENTE" : <a href={c.redes.instagram} rel="noopener noreferrer">Instagram</a>}</li>
          </ul>
        </section>
      </main>

      <footer>
        <p>{c.perfil.nombre} {c.perfil.apellidos}</p>
        <p>Responsable del sitio: {c.legal.responsable}</p>
        <p>Fuente de pago: {c.legal.fuentePago}</p>
        <p>Aviso legal: {c.legal.avisoLegal}</p>
        <p>Última actualización: {c.legal.aprobacion.fecha}</p>
      </footer>
    </>
  );
}
