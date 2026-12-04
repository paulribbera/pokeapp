/**
 * Fondo panorámico pixel-art de Kanto (Día/Noche), fijo al viewport.
 *
 * - La imagen cambia sola con la clase `.dark` (solo se descarga la del modo activo).
 * - Nunca se encoge por debajo de 720px de alto: en pantallas pequeñas se recorta
 *   por los laterales (y por el cielo en horizontal) en lugar de perder píxeles.
 * - Un velo suave mantiene legibles los textos que quedan sobre el fondo.
 * Estilos en `globals.css` (`.kanto-backdrop` y `.kanto-veil`).
 */
export function KantoBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="kanto-backdrop absolute inset-0" />
      <div className="kanto-veil absolute inset-0" />
    </div>
  );
}
