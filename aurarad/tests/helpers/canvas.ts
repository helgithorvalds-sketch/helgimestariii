// Set builders paint their textures on canvases (shared/look/paint.ts ctex), and vitest runs in node, which has no
// `document`. fakeCanvas() installs a stand-in whose canvases take every 2D call and paint nothing, so a builder runs
// whole and its geometry can be compared (digest). It never replaces a real document.
import * as THREE from "three";

/** a function-proxy that answers every property read and call with itself (a 2D context, a gradient, image data) */
const sink: unknown = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : sink), apply: () => sink, set: () => true });

export function fakeCanvas() {
  const g = globalThis as { document?: unknown };
  if (g.document) return;
  g.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => sink }) };
}

/** a painted stroke or fill as a recording canvas saw it: the call and the style it drew with (a css string, or
 *  "gradient" / "pattern") */
export type Paint = { op: "fill" | "fillRect" | "stroke" | "strokeRect" | "fillText" | "strokeText"; style: string };
/** the alpha of a css colour ("rgba(...)", "rgb(...)", "#rgb[a]", "#rrggbb[aa]"); NaN when it is not one */
export const cssAlpha = (s: string) => {
  const m = /^rgba?\(([^)]*)\)$/.exec(s.trim());
  if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean); return p.length > 3 ? Number(p[3]) : 1; }
  const h = /^#([0-9a-f]{3,8})$/i.exec(s.trim());
  if (h) return h[1].length === 4 ? parseInt(h[1][3] + h[1][3], 16) / 255 : h[1].length === 8 ? parseInt(h[1].slice(6), 16) / 255 : 1;
  return NaN;
};
/** a stand-in document whose canvases record every fill and stroke (with the style it used) into the returned list,
 *  replacing any `document` until the returned restore() */
export function recordCanvas() {
  const log: Paint[] = [];
  const g = globalThis as { document?: unknown };
  const prev = g.document;
  const ctx = () => {
    const st = { fillStyle: "#000000" as unknown, strokeStyle: "#000000" as unknown };
    const name = (v: unknown) => (typeof v === "string" ? v : "gradient");
    const fills = new Set(["fill", "fillRect", "fillText"]), strokes = new Set(["stroke", "strokeRect", "strokeText"]);
    return new Proxy({} as Record<string | symbol, unknown>, {
      get: (_t, k) => {
        if (k === "fillStyle" || k === "strokeStyle") return st[k];
        if (typeof k === "string" && fills.has(k)) return () => log.push({ op: k as Paint["op"], style: name(st.fillStyle) });
        if (typeof k === "string" && strokes.has(k)) return () => log.push({ op: k as Paint["op"], style: name(st.strokeStyle) });
        return sink;
      },
      set: (_t, k, v) => { if (k === "fillStyle" || k === "strokeStyle") st[k] = v; return true; },
    });
  };
  g.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx() }) };
  return { log, restore: () => { g.document = prev; } };
}

/** a set's geometry as numbers: per mesh (in traversal order) its vertex count and a weighted sum of its positions
 *  (world space) and of its colours, rounded to 1e-4; equal for equal geometry */
export function digest(o: THREE.Object3D): number[][] {
  o.updateMatrixWorld(true);
  const out: number[][] = [];
  const v = new THREE.Vector3();
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position, col = m.geometry.attributes.color;
    let s = 0, k = 0;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
      s += v.x * ((i % 7) + 1) + v.y * ((i % 5) + 2) + v.z * ((i % 3) + 3);
      if (col) k += col.getX(i) + 2 * col.getY(i) + 3 * col.getZ(i);
    }
    out.push([p.count, Math.round(s * 1e4) / 1e4, Math.round(k * 1e4) / 1e4]);
  });
  return out;
}
