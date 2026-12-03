// Landmarks in the original 2172 × 724 engraving. All scenery positions and the
// collision surfaces scale together around the crown of the terminal abutment.
const engraving = { width: 2172, height: 724, capCenter: 1817, capTop: 246,
  capHalfWidth: 82, deck: 313, railTop: 271 };

/** Screen-space coordinates relative to the clipped illustration, with Y down. */
export function bridgeMasonry(width: number, height: number, deckY: number, mode: "hero" | "footer") {
  const artWidth = Math.max(width * 1.1, height * (mode === "hero" ? 2.58 : 3.09));
  const scale = artWidth / engraving.width;
  const restX = width * .86;
  const top = deckY - engraving.deck * scale;
  return {
    width: artWidth, height: engraving.height * scale,
    left: restX - engraving.capCenter * scale, top, restX,
    restY: top + engraving.capTop * scale, railY: top + engraving.railTop * scale,
    capHalfWidth: engraving.capHalfWidth * scale,
  };
}
