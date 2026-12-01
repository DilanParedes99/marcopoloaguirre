// Visor de la galería: mejora progresiva sobre la API nativa de popover.
// Sin este archivo el visor abre, cierra y responde a Esc igualmente.
// Con él:
//  - Anterior/Siguiente cierran el visor actual antes de abrir el otro (el
//    navegador, por sí solo, los apilaría: el botón vive dentro del visor).
//  - Flechas ← → del teclado para navegar.
//  - El foco entra al visor (botón Cerrar) y la página de fondo no se desplaza.
(() => {
  "use strict";
  if (!HTMLElement.prototype.hasOwnProperty("popover")) return;

  const abierto = () => document.querySelector("[data-visor]:popover-open");

  const ir = (desde, destinoId) => {
    const destino = document.getElementById(destinoId);
    if (!destino || destino === desde) return;
    desde.hidePopover();
    destino.showPopover();
  };

  document.addEventListener("click", (e) => {
    const boton = e.target instanceof Element ? e.target.closest("[data-visor-ir]") : null;
    if (!boton) return;
    const visor = boton.closest("[data-visor]");
    if (!visor) return;
    e.preventDefault(); // cancela la apertura nativa (que apilaría el visor)
    ir(visor, boton.getAttribute("popovertarget"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const visor = abierto();
    if (!visor) return;
    const boton = visor.querySelector(`[data-visor-ir="${e.key === "ArrowLeft" ? "anterior" : "siguiente"}"]`);
    if (!boton) return;
    e.preventDefault();
    ir(visor, boton.getAttribute("popovertarget"));
  });

  // "toggle" no burbujea: se escucha en fase de captura.
  document.addEventListener(
    "toggle",
    (e) => {
      const visor = e.target;
      if (!(visor instanceof HTMLElement) || !visor.hasAttribute("data-visor")) return;
      if (e.newState === "open") {
        document.documentElement.classList.add("visor-abierto");
        visor.querySelector("[data-visor-cerrar]")?.focus({ preventScroll: true });
      } else if (!abierto()) {
        document.documentElement.classList.remove("visor-abierto");
      }
    },
    true,
  );
})();
