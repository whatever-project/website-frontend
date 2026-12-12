"use client";

import type { ReactNode } from "react";
import "./PaperLetter.css";

/*
 * The paper letter: the real /assets/paper.png, drawn as a stretchable 9-slice (CSS border-image) so the sheet grows with its content.
 * The torn edges, stained corners and soft shadow keep their size; only the pale centre stretches.
 *
 * paper.png is a 1500x1500 canvas with transparent margins. Measured (alpha > 50%): the sheet is x 62-1433, y 296-1103 (1372 x 808 px).
 * Margins around it: top 296, left 62, right 66, bottom 396. The stain band along the edges is about 120px wide (the colour is cream by
 * then, and the torn edge wobbles by at most 12px), so each slice = margin + 120.
 *
 * --u is one image pixel at the displayed size (the sheet is 100cqw wide), so the paper scales as a whole and is only stretched vertically.
 * border-image-outset = the transparent margins, so the element's box is exactly the visible paper.
 */
export default function PaperLetter({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`paper-letter ${className}`}>
      <div className="paper-letter-sheet">{children}</div>
    </div>
  );
}
