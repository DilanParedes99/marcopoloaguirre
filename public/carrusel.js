// Galería en flujo continuo: mejora progresiva sobre la tira deslizable.
// Sin este archivo (o con «reducir movimiento») queda la tira con snap, a mano.
//
// - Las fotos fluyen de forma continua y lenta, en bucle (las copias del HTML
//   cierran el círculo sin saltos visibles).
// - Se frena con suavidad (no de golpe) con el ratón encima, con foco dentro, con
//   el visor abierto, fuera de pantalla o con la pestaña oculta, y retoma igual.
// - Quien desliza la tira toma el control; el flujo vuelve 3 s después.
// - Solo cambia atributos y scrollLeft, nunca textos ni nodos: así no interfiere
//   con la hidratación de React.
(() => {
  "use strict";
  const lista = document.querySelector("[data-carrusel]");
  const seccion = lista?.closest("section");
  const copias = lista ? [...lista.querySelectorAll("[data-carrusel-copia]")] : [];
  if (!lista || !seccion || copias.length === 0) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const VELOCIDAD = matchMedia("(min-width: 1024px)").matches ? 32 : 24; // px por segundo
  const SUAVIDAD = 0.35; // s para acelerar o frenar
  const ESPERA_TRAS_TOCAR = 3000; // ms

  let encima = false;
  let conFoco = false;
  let enPantalla = false;
  let tocandoHasta = 0;
  let velocidad = 0;
  let posicion = 0;
  let anterior;

  copias.forEach((c) => (c.hidden = false));
  lista.dataset.deriva = "";
  posicion = lista.scrollLeft; // arranca desde donde esté la tira

  // Ancho de un juego completo de fotos: de la primera original a su copia.
  const vuelta = () => copias[0].offsetLeft - lista.children[0].offsetLeft;
  const visorAbierto = () => document.documentElement.classList.contains("visor-abierto");
  const fluye = () => !encima && !conFoco && enPantalla && !visorAbierto() && performance.now() > tocandoHasta;

  function cuadro(ahora) {
    const dt = anterior === undefined ? 0 : Math.min((ahora - anterior) / 1000, 0.1);
    anterior = ahora;
    // Acercamiento exponencial a la velocidad objetivo: arranca y frena sin golpes.
    const objetivo = fluye() ? VELOCIDAD : 0;
    velocidad += (objetivo - velocidad) * (1 - Math.exp(-dt / SUAVIDAD));

    if (performance.now() <= tocandoHasta) {
      posicion = lista.scrollLeft; // la persona movió la tira: se respeta dónde la dejó
    } else if (velocidad > 0.5) {
      posicion += velocidad * dt;
      const v = vuelta();
      if (v > 0 && posicion >= v) posicion -= v; // vuelve al inicio sin salto visible
      lista.scrollLeft = posicion;
    }
    requestAnimationFrame(cuadro);
  }

  // El ratón encima (no el dedo: en pantallas táctiles no hay «encima»).
  seccion.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") encima = true;
  });
  seccion.addEventListener("pointerleave", () => {
    encima = false;
  });
  seccion.addEventListener("focusin", () => {
    conFoco = true;
  });
  seccion.addEventListener("focusout", () => {
    setTimeout(() => {
      conFoco = seccion.contains(document.activeElement);
    });
  });

  // Deslizar con el dedo o la rueda horizontal: la persona toma el control.
  const tomarControl = () => {
    tocandoHasta = performance.now() + ESPERA_TRAS_TOCAR;
    velocidad = 0;
  };
  lista.addEventListener("touchstart", tomarControl, { passive: true });
  lista.addEventListener("touchmove", tomarControl, { passive: true });
  lista.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) tomarControl();
    },
    { passive: true },
  );
  // Si se desliza más allá de una vuelta completa, se recoloca en el juego original.
  lista.addEventListener(
    "scroll",
    () => {
      const v = vuelta();
      if (performance.now() <= tocandoHasta && v > 0 && lista.scrollLeft >= v) lista.scrollLeft -= v;
    },
    { passive: true },
  );

  new IntersectionObserver(([entrada]) => {
    enPantalla = entrada.isIntersecting;
  }).observe(lista);

  requestAnimationFrame(cuadro);
})();
