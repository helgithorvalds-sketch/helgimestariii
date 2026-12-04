// A character (or any Pen drawing) on a 2D canvas: the natturufraedi cast drawn flat, without the 3D world. The
// drawing is the 600 x 1000 design (soles at y = 975), placed with its soles at (x, y) on the 1080 x 1920 frame,
// `h` px tall. Redrawn only when `dep` changes, so a held pose costs nothing.
import React, { useLayoutEffect, useRef } from "react";
import { Pen } from "./look/toon";

export const PenCanvas: React.FC<{ w: number; h: number; draw: (p: Pen) => void; dep: string; style?: React.CSSProperties; res?: number }> = ({ w, h, draw, dep, style, res = 1.5 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w * res, h * res);
    g.setTransform(res, 0, 0, res, 0, 0);
    draw(new Pen(g));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep, w, h, res]);
  return <canvas ref={ref} width={Math.round(w * res)} height={Math.round(h * res)} style={{ width: w, height: h, ...style }} />;
};

/** a 600 x 1000 design drawing standing with its soles at (x, y), h px tall (the design's 1000 units), mirrored or
 *  rotated (deg, about the soles) as asked */
export const Toon: React.FC<{ x: number; y: number; h: number; draw: (p: Pen) => void; dep: string; mirror?: boolean; rot?: number; opacity?: number; squash?: number }> = ({ x, y, h, draw, dep, mirror, rot = 0, opacity = 1, squash = 0 }) => {
  const k = h / 1000, w = 600 * k;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - 975 * k, width: w, height: h, opacity,
      transformOrigin: `${w / 2}px ${975 * k}px`, transform: `rotate(${rot}deg) scale(${(mirror ? -1 : 1) * (1 + squash * 0.5)}, ${1 - squash})` }}>
      <PenCanvas w={w} h={h} dep={dep} res={Math.max(1, Math.min(2.2, 1100 / h))} draw={(p) => { p.g.scale(k, k); draw(p); }} />
    </div>
  );
};
