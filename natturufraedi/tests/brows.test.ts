// Sóley's fringe brows (src/shared/look/toon.ts, review Minor 7 / 9a M5): they land on her hair as soft strokes whose
// higher end is lifted 1.5 u. They used to slant up toward the nose for every expression, so she could never look
// stern; now a frown slants down toward the nose. A frown is an inner end pulled down (dI > 0) below the outer one
// (dI > dO): dI > dO alone would also take smile [0, -1] and whistle [-2, -4], which Kafli 1 gives her. Every
// expression Kafli 1 gives her (smile, whistle, curious, shock) draws exactly as before: the same canvas calls,
// recorded below and compared with the hashes the drawing gave before the fix.
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { Pen, fringeBrow, type Expr } from "../src/shared/look/toon";
import { drawSoley, drawKari } from "../src/shared/cast/recurring";

/** a 2D context that records every call and every property write (gradients by number), in order */
const recorder = () => {
  const log: string[] = [];
  let grads = 0;
  const val = (v: unknown) => (typeof v === "object" && v !== null ? String((v as { id?: unknown }).id ?? "obj") : String(v));
  const obj = (tag: string): object => new Proxy({ id: tag }, {
    get: (_, k) => (k === "id" ? tag : (...a: unknown[]) => {
      log.push(`${tag}.${String(k)}(${a.map(val).join(",")})`);
      return String(k).startsWith("create") ? obj(`grad${grads++}`) : undefined;
    }),
    set: (_, k, v) => { log.push(`${tag}.${String(k)}=${val(v)}`); return true; },
  });
  return { g: obj("g") as CanvasRenderingContext2D, log };
};
const drawn = (draw: (p: Pen) => void) => {
  const r = recorder();
  draw(new Pen(r.g));
  return `${createHash("sha256").update(r.log.join("\n")).digest("hex").slice(0, 16)} ${r.log.length}`;
};

describe("fringe brows", () => {
  it("stern (dI > dO): the inner end sits lower than the outer end (canvas y grows downward)", () => {
    const [inner, outer] = fringeBrow("stern");
    expect(inner).toBeGreaterThan(outer);
  });
  it("every other expression keeps the fringe's raised inner end: [min(dI, dO) - 1.5, max(dI, dO)]", () => {
    expect(fringeBrow("smile")).toEqual([-2.5, 0]); // brow [0, -1]: dI > dO, but no frown
    expect(fringeBrow("whistle")).toEqual([-5.5, -2]); // brow [-2, -4]: likewise
    expect(fringeBrow("curious")).toEqual([-5.5, -1]);
    expect(fringeBrow("neutral")).toEqual([-2.5, 0]);
  });
  it("Sóley's Kafli 1 expressions draw exactly as before the fix; stern draws differently", () => {
    const before: Partial<Record<Expr, string>> = {
      smile: "0406f8a1ce2fc3ea 3116", whistle: "1494d5b1d25e7274 3052", curious: "79854c0807f0cc66 3142", shock: "a386ad296f78d0fa 3188",
    };
    for (const [e, h] of Object.entries(before)) expect(drawn((p) => drawSoley(p, e as Expr)), e).toBe(h);
    expect(drawn((p) => drawSoley(p, "stern"))).not.toBe("f5063a6fa8b73001 3132"); // her stern before the fix
    expect(drawn((p) => drawKari(p, "stern"))).toBe("a6bbc973a9caef8a 1424"); // no fringe: Kári's brows are untouched
  });
});
