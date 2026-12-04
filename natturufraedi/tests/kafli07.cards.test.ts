// Kafli 7's cards and posed World, round 1 of the world review (Task 7.1 review 1):
// - M2: a card's (or an effect's) key names everything its drawing uses. The card pools cache a canvas by key, so a
//   drawing that read a value the key only names rounded would hand every later frame in that bin the first frame's
//   pixels (render-history dependence). Checked by drawing every card and effect of the moving shots, in every frame,
//   into a recording canvas: two drawings under one key must make the same calls with the same numbers.
// - M1: a shot looks the same whatever was rendered before it in the page. The slope, built late, must not change the
//   island the street, the aerial and the sea shots show (Heimaklettur's shadow).
// - I2: the adult puffin under water stays inside its 600 x 1000 card (its bill was clipped at the edge), and its
//   sandeels hang under the bill, drawn before it (they made a grille over it).
import { describe, it, expect, beforeAll } from "vitest";
import * as THREE from "three";
import { fakeCanvas, recordCanvas } from "./helpers/canvas";
import { SHOTS } from "../src/kaflar/kafli07/story";
import type { Stage } from "../src/shared/cast/cards";
import type { Pen as PenT } from "../src/shared/look/toon";

const shot = (r: number) => SHOTS.find((s) => s.row === r)!;

// ---------------- a canvas that records what is drawn ----------------
/** a 2D context that logs every call with its numbers (and every style or width set), and returns gradients that log
 *  their stops; enough to compare two drawings */
const callLog = () => {
  const names: string[] = [], nums: number[] = [];
  const put = (name: string, args: unknown[]) => {
    names.push(name);
    for (const a of args) if (typeof a === "number") nums.push(a); else if (typeof a === "string") names.push(a); else if (Array.isArray(a)) for (const v of a) if (typeof v === "number") nums.push(v);
  };
  const grad = (name: string) => ({ addColorStop: (o: number, c: string) => put(`${name}.stop`, [o, c]) });
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (_t, k) => {
      if (typeof k !== "string") return undefined;
      if (k === "createLinearGradient" || k === "createRadialGradient") return (...a: unknown[]) => { put(k, a); return grad(k); };
      if (k === "measureText") return () => ({ width: 0 });
      return (...a: unknown[]) => put(k, a);
    },
    set: (_t, k, v) => { put(`${String(k)}=`, [typeof v === "object" ? "obj" : v]); return true; },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, names, nums };
};

describe("kafli07 cards: a card's key names everything its drawing uses (review M2)", () => {
  let World: typeof import("../src/kaflar/kafli07/world").World, Pen: typeof PenT;
  beforeAll(async () => {
    fakeCanvas();
    ({ World } = await import("../src/kaflar/kafli07/world"));
    ({ Pen } = await import("../src/shared/look/toon"));
  });
  it("every card and effect drawn under one key draws the same calls with the same numbers, in every frame of the moving shots", () => {
    const W = new World(), cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    let staged: Stage = { places: [], fx: [] };
    (W as unknown as { cards: { render: (s: Stage) => void } }).cards.render = (s) => { staged = s; };
    const seen = new Map<string, { names: string[]; nums: number[]; f: number }>();
    let compared = 0;
    // the flapping puffling (5-8, 33, 34), the puffin's wing strokes (19), Sóley's held puffling (33)
    for (const r of [5, 6, 7, 8, 19, 33, 34]) {
      const s = shot(r);
      for (let f = s.a; f < s.b; f++) {
        W.update(s.id, f, cam, sc);
        for (const p of [...staged.places, ...staged.fx]) {
          const rec = callLog();
          p.draw(new Pen(rec.ctx));
          const was = seen.get(p.key);
          if (!was) { seen.set(p.key, { ...rec, f }); continue; }
          compared++;
          const tag = `row ${r}: ${p.key} at frame ${f} (first drawn at ${was.f})`;
          expect(rec.names, tag).toEqual(was.names);
          expect(rec.nums.length, tag).toBe(was.nums.length);
          const off = rec.nums.reduce((m, v, i) => Math.max(m, Math.abs(v - was.nums[i])), 0);
          expect(off, tag).toBeLessThan(1e-6);
        }
      }
    }
    expect(compared).toBeGreaterThan(100);
  }, 240000);
});

describe("kafli07 World: a shot looks the same whatever was rendered before it (review M1)", () => {
  it("the island's shadows and colours in a shot do not depend on whether the slope was built (or shown) earlier", async () => {
    fakeCanvas();
    const { World } = await import("../src/kaflar/kafli07/world");
    const cam = new THREE.PerspectiveCamera(), sc = new THREE.Scene();
    /** the casting and receiving flags and some vertex colours of every mesh of the island, posed for row r */
    const flags = (W: InstanceType<typeof World>, r: number) => {
      W.update(shot(r).id, shot(r).a + 10, cam, sc);
      const out: string[] = [];
      W.root.getObjectByName("island")!.traverse((o) => {
        const m = o as THREE.Mesh, col = m.geometry?.attributes.color as THREE.BufferAttribute | undefined;
        if (m.isMesh) out.push(`${m.name}:${m.castShadow ? 1 : 0}${m.receiveShadow ? 1 : 0}:${col ? Array.from({ length: Math.min(30, col.count) }, (_, i) => col.getY(i * 7 % col.count).toFixed(4)).join(",") : "-"}`);
      });
      return out;
    };
    const rows = [3, 1, 6, 9, 5, 30];
    const fresh = new World(), freshFlags = rows.map((r) => flags(fresh, r));
    const late = new World();
    flags(late, 30); flags(late, 5); // the slope first
    const lateFlags = rows.map((r) => flags(late, r));
    rows.forEach((r, i) => expect(lateFlags[i], `row ${r}`).toEqual(freshFlags[i]));
    // and each shot on its own, in a World that posed nothing else first
    rows.forEach((r, i) => expect(flags(new World(), r), `row ${r} alone`).toEqual(freshFlags[i]));
  }, 240000);
});

// ---------------- the puffin under water ----------------
/** the box a drawing covers on its canvas: a context that follows the transform and the clips, and grows a box by
 *  every fill (the path's points) and every stroke (its points and half its width) */
const coverage = () => {
  type M = [number, number, number, number, number, number];
  type Box = [number, number, number, number] | null;
  let m: M = [1, 0, 0, 1, 0, 0], clip: Box = null, lw = 1;
  const stack: { m: M; clip: Box; lw: number }[] = [];
  let path: [number, number][] = [];
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const T = (x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const scale = () => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
  const grow = (pad: number) => {
    for (const [x, y] of path) {
      let x0 = x - pad, y0 = y - pad, x1 = x + pad, y1 = y + pad;
      if (clip) { x0 = Math.max(x0, clip[0]); y0 = Math.max(y0, clip[1]); x1 = Math.min(x1, clip[2]); y1 = Math.min(y1, clip[3]); if (x0 > x1 || y0 > y1) continue; }
      box[0] = Math.min(box[0], x0); box[1] = Math.min(box[1], y0); box[2] = Math.max(box[2], x1); box[3] = Math.max(box[3], y1);
    }
  };
  const mul = (a: M, b: M): M => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const fns: Record<string, (...a: number[]) => unknown> = {
    save: () => { stack.push({ m: [...m] as M, clip, lw }); },
    restore: () => { const s = stack.pop(); if (s) ({ m, clip, lw } = s); },
    translate: (x, y) => { m = mul(m, [1, 0, 0, 1, x, y]); },
    scale: (x, y) => { m = mul(m, [x, 0, 0, y, 0, 0]); },
    rotate: (a) => { m = mul(m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); },
    beginPath: () => { path = []; },
    moveTo: (x, y) => { path.push(T(x, y)); },
    lineTo: (x, y) => { path.push(T(x, y)); },
    arc: (x, y, r) => { for (let i = 0; i < 16; i++) path.push(T(x + r * Math.cos((i / 16) * 6.283), y + r * Math.sin((i / 16) * 6.283))); },
    clip: () => { const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]); const c: [number, number, number, number] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; clip = clip ? [Math.max(c[0], clip[0]), Math.max(c[1], clip[1]), Math.min(c[2], clip[2]), Math.min(c[3], clip[3])] : c; },
    fill: () => grow(0),
    stroke: () => grow((lw * scale()) / 2),
  };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (_t, k) => (typeof k === "string" && fns[k] ? fns[k] : typeof k === "string" && k.startsWith("create") ? () => ({ addColorStop: () => undefined }) : () => undefined),
    set: (_t, k, v) => { if (k === "lineWidth") lw = v as number; return true; },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, box };
};

describe("kafli07 the adult puffin's card (review I2)", () => {
  let dyr: typeof import("../src/kaflar/kafli07/dyr"), Pen: typeof PenT;
  beforeAll(async () => {
    fakeCanvas();
    dyr = await import("../src/kaflar/kafli07/dyr");
    ({ Pen } = await import("../src/shared/look/toon"));
  });
  it("stays inside its 600 x 1000 card, heading either way, its wings at either end of their stroke, with and without its sandeels", () => {
    for (const dir of [1, -1] as const) for (const stroke of [0, 0.5, 1]) for (const eels of [true, false]) {
      const c = coverage();
      dyr.drawLundi(new Pen(c.ctx), dir, stroke, eels, 0);
      const [x0, y0, x1, y1] = c.box, tag = `dir ${dir}, stroke ${stroke}, eels ${eels}`;
      expect(x0, tag).toBeGreaterThanOrEqual(4); expect(x1, tag).toBeLessThanOrEqual(596);
      expect(y0, tag).toBeGreaterThanOrEqual(4); expect(y1, tag).toBeLessThanOrEqual(996);
    }
  });
  it("draws its sandeels before its bill (the bill on top: its grey base, its yellow stripe and its red)", () => {
    const rec = recordCanvas();
    let log: { op: string; style: string }[];
    try { dyr.drawLundi(new Pen(document.createElement("canvas").getContext("2d")!), 1, 0.5, true, 0); log = rec.log; } finally { rec.restore(); }
    const at = (col: string, last = false) => { const i = (last ? [...log].reverse() : log).findIndex((l) => l.style.toLowerCase() === col); return i < 0 ? -1 : last ? log.length - 1 - i : i; };
    const eelLast = at(dyr.LUNDI.eel, true);
    expect(eelLast).toBeGreaterThanOrEqual(0);
    for (const col of [dyr.LUNDI.billBase, dyr.LUNDI.billStripe, dyr.LUNDI.bill]) {
      expect(at(col), col).toBeGreaterThan(eelLast);
    }
  });
});
