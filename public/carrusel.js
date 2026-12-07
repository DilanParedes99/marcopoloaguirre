// Carrusel automático de la galería: mejora progresiva sobre la tira deslizable.
// Sin este archivo, la tira se desliza a mano y los controles quedan ocultos.
//
// - Avanza una foto cada 5 s con desplazamiento suave; al final vuelve al inicio.
// - Se detiene mientras el ratón está encima, hay foco dentro de la galería, el
//   visor está abierto, la galería no está en pantalla o la pestaña está oculta.
// - Si la persona desliza la tira (dedo o rueda horizontal) o pulsa Pausar, la
//   reproducción automática se detiene hasta que pulse Reproducir (WCAG 2.2.2).
// - Con «reducir movimiento» empieza en pausa y los saltos no se animan.
(() => {
  "use strict";
  const lista = document.querySelector("[data-carrusel]");
  const controles = document.querySelector("[data-carrusel-controles]");
  const seccion = lista?.closest("section");
  if (!lista || !controles || !seccion || lista.children.length < 2) return;

  const INTERVALO = 5000;
  const reducir = matchMedia("(prefers-reduced-motion: reduce)");
  const botonPausa = controles.querySelector("[data-carrusel-pausa]");

  let pausadoPorUsuario = reducir.matches;
  let encima = false;
  let conFoco = false;
  let enPantalla = false;
  let temporizador;

  const comportamiento = () => (reducir.matches ? "auto" : "smooth");
  const paso = () => {
    const ancho = lista.children[0].getBoundingClientRect().width;
    return ancho + (parseFloat(getComputedStyle(lista).columnGap) || 0);
  };
  const alFinal = () => lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 4;
  const alInicio = () => lista.scrollLeft <= 4;

  function mover(direccion) {
    if (direccion > 0 && alFinal()) lista.scrollTo({ left: 0, behavior: comportamiento() });
    else if (direccion < 0 && alInicio()) lista.scrollTo({ left: lista.scrollWidth, behavior: comportamiento() });
    else lista.scrollBy({ left: direccion * paso(), behavior: comportamiento() });
  }

  const visorAbierto = () => document.documentElement.classList.contains("visor-abierto");
  const debeAvanzar = () => !pausadoPorUsuario && !encima && !conFoco && enPantalla && !document.hidden && !visorAbierto();

  // Un solo temporizador que se reprograma: así cada intervalo dura 5 s completos.
  function programar() {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      if (debeAvanzar()) mover(1);
      programar();
    }, INTERVALO);
  }

  function pintar() {
    // Solo atributos: el texto visible lo alterna el CSS (ver globals.css).
    botonPausa.dataset.pausado = String(pausadoPorUsuario);
    botonPausa.setAttribute("aria-label", pausadoPorUsuario ? "Reproducir carrusel" : "Pausar carrusel");
    // Mientras rota solo no se anuncia cada cambio; en pausa sí (patrón de carrusel de WAI-ARIA).
    lista.setAttribute("aria-live", pausadoPorUsuario ? "polite" : "off");
  }

  function pausar(valor) {
    pausadoPorUsuario = valor;
    pintar();
    programar();
  }

  botonPausa.addEventListener("click", () => pausar(!pausadoPorUsuario));
  controles.querySelectorAll("[data-carrusel-ir]").forEach((boton) =>
    boton.addEventListener("click", () => {
      mover(boton.dataset.carruselIr === "siguiente" ? 1 : -1);
      programar();
    }),
  );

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
    // focusout ocurre antes de que el foco llegue al siguiente elemento.
    setTimeout(() => {
      conFoco = seccion.contains(document.activeElement);
    });
  });

  // Si la persona desliza la tira, toma el control.
  lista.addEventListener("touchstart", () => pausar(true), { passive: true });
  lista.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) pausar(true);
    },
    { passive: true },
  );

  new IntersectionObserver(([entrada]) => {
    enPantalla = entrada.isIntersecting;
  }).observe(lista);
  reducir.addEventListener("change", () => {
    if (reducir.matches) pausar(true);
  });

  controles.hidden = false;
  pintar();
  programar();
})();
