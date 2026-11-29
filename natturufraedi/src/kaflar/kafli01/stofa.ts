// Amma's living room, row by row (Skotlisti): who stands where, which face and pose each one has, and when it changes
// (story BEATS, 0-3 frames before the word). Row 4 also has the close-up of Amma's old photo, which comes alive:
// sepia young Amma turns to colour and waves on "ára".
//   4  Amma (smile_closed) holds the photo, Sóley curious (smile), Kári grins; then the photo insert
//   10 Sóley tilts her head (curious: open eyes, inner brows up): "Bíddu… af hverju…"
//   17 Kári sprays an imaginary hose (side view, grin)
//   18 Amma, wry (smile), puts him right; Kári gapes (shock) on "ekki"
//   28 the kids look down at the floor under them: Sóley shock -> smile on "enn", Kári peeks at his toes
//   30 Amma glows with pride (relief); Sóley hugs her on "stríðið"
import { bodyFront, bodySide, Expr, Pen } from "../../shared/look/toon";
import { drawAmma, drawKari, drawSoley, AMMA_UNG, SEEDS, KARI } from "../../shared/cast/recurring";
import { card, blob, lidAt, Stage, CamInfo } from "../../shared/cast/cards";
import { fxPsss } from "./fx";
import { SOLEY_SPOT, KARI_SPOT, AMMA_SOFA, PHOTO, STOFA, V3 } from "./geo";
import { BEATS } from "./story";

const at = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
/** Sóley's spot beside the armchair for the hug: at Amma's left shoulder, leaning in */
const HUG_SPOT: V3 = at(STOFA, [-0.56, 0, 1.34]);

/** the old photo (480 x 600): cream frame, young Amma in 1973 before a red house; sepia until she comes alive (k 0..1) */
export const drawPhoto = (p: Pen, k: number, wave: number) => {
  const g = p.g;
  p.poly([[14, 14], [466, 14], [466, 586], [14, 586]], "#f1e6cc", 12);
  const inner: [number, number][] = [[48, 48], [432, 48], [432, 552], [48, 552]];
  const scene = (alive: boolean) => p.clip(inner, () => {
    g.fillStyle = "#9fc6e6"; g.fillRect(48, 48, 384, 504);
    p.poly([[48, 300], [200, 230], [432, 290], [432, 552], [48, 552]], "#7fa84a", 0);
    p.poly([[250, 330], [430, 330], [430, 470], [250, 470]], "#c94a2c", 5);
    p.poly([[238, 334], [340, 262], [442, 334]], "#3f7a4e", 5);
    p.poly([[280, 370], [320, 370], [320, 410], [280, 410]], "#f4f0e6", 4);
    g.save(); g.translate(240 - 300 * 0.78, 120 - 150 * 0.78); g.scale(0.78, 0.78);
    bodyFront(p, AMMA_UNG, { mode: "stand", expr: alive ? "smile_closed" : "smile", seed: SEEDS.amma, look: 0, ...(alive ? { wave } : {}) });
    g.restore();
  });
  g.save(); g.filter = "sepia(0.9) saturate(0.75) brightness(1.04)"; scene(false); g.restore();
  if (k > 0) { g.save(); g.globalAlpha = k; scene(true); g.restore(); }
  p.poly(inner, null, 7);
  p.poly([[14, 14], [466, 14], [466, 586], [14, 586]], null, 12);
};

type Who = { amma: Expr; soley: Expr; kari: Expr; photo?: boolean; soleyLookY?: number; kariLookY?: number; soleyTilt?: number; kariTilt?: number; mime?: boolean; hug?: boolean; nod?: number };
/** the living room's cast for Skotlisti row `row` at frame f */
const WHO = (row: number, f: number): Who => {
  const B = (k: string) => BEATS[k].f;
  switch (row) {
    case 4: return { amma: "smile_closed", soley: "smile", kari: "grin", photo: true };
    case 10: return { amma: "smile_closed", soley: "curious", kari: "neutral", soleyTilt: 12 };
    case 17: return { amma: "smile_closed", soley: "smile", kari: "grin", mime: f >= B("mime") };
    case 18: return { amma: "smile", soley: "smile", kari: f >= B("kariShock") ? "shock" : "grin" };
    case 28: return { amma: "smile_closed", soley: f >= B("still") ? "smile" : "shock", kari: "smile", soleyLookY: 2, kariLookY: 2, soleyTilt: 16, kariTilt: -18, nod: 1 };
    case 30: return { amma: "relief", soley: f >= B("hug") ? "smile_closed" : "smile", kari: "grin", hug: f >= B("hug") };
    default: return { amma: "smile_closed", soley: "smile", kari: "grin", photo: true };
  }
};

export const stofaStage = (out: Stage, cam: CamInfo, f: number, row: number, contact: [number, number, number]) => {
  const w = WHO(row, f), la = lidAt(f, 47), ls = lidAt(f, 21), lk = lidAt(f, 34);
  // once the close-up photo is up, her own small photo prop goes (the close-up is that photo)
  const prop = w.photo && !(row === 4 && f >= BEATS.photo.f);
  out.places.push(card(cam, "amma-g", { e: w.amma, b: la, ph: prop }, (p, light) => drawAmma(p, w.amma, "gomul", { mode: "sit", ...(prop ? { prop: "photo" as const } : {}), light, blink: la }), ...AMMA_SOFA, 0.97));
  const sp = w.hug ? HUG_SPOT : SOLEY_SPOT;
  out.places.push(card(cam, "soley", { e: w.soley, b: ls, y: w.soleyLookY ?? 0, t: w.soleyTilt ?? 4, h: !!w.hug, n: w.nod ?? 0 }, (p, light) =>
    drawSoley(p, w.soley, { facing: 1, look: 1, light, blink: ls, lookY: w.soleyLookY ?? 0, nod: w.nod ?? 0, headTilt: w.soleyTilt ?? 4, ...(w.hug ? { hug: 1 as const, tilt: 9 } : {}) }), ...sp));
  blob(out, sp[0], sp[1], sp[2], contact);
  if (w.mime) out.places.push(card(cam, "kari-mime", { e: w.kari, b: lk }, (p, light) => bodySide(p, KARI, { mode: "stand", prop: "mime", expr: w.kari, seed: SEEDS.kari, light, blink: lk }), ...KARI_SPOT));
  else out.places.push(card(cam, "kari", { e: w.kari, b: lk, y: w.kariLookY ?? 0, t: w.kariTilt ?? -3, n: w.nod ?? 0 }, (p, light) =>
    drawKari(p, w.kari, { facing: -1, look: -1, light, blink: lk, lookY: w.kariLookY ?? 0, nod: w.nod ?? 0, headTilt: w.kariTilt ?? -3, ...(w.nod ? { tilt: -6 } : {}) }), ...KARI_SPOT));
  // row 17: his imaginary jet, a dashed arc and "PSSSS!" out of his fists
  if (w.mime) out.fx.push({ key: "psss", cw: 320, ch: 200, draw: fxPsss, x: KARI_SPOT[0] + cam.right.x * 0.6, y: KARI_SPOT[1] + 1.22, z: KARI_SPOT[2] + cam.right.z * 0.6 + 0.05, w: 0.62, h: 0.39 });
  blob(out, KARI_SPOT[0], KARI_SPOT[1], KARI_SPOT[2], contact);
  // row 4's close-up: the photo in her hands, sepia, then alive and waving
  if (row === 4 && f >= BEATS.photo.f) {
    const k = f >= BEATS.alive.f ? 1 : 0, wave = k ? Math.round(Math.sin((f - BEATS.alive.f) * 0.5) * 2) / 2 : 0; // a cut from sepia to colour, no ghosting
    out.fx.push({ key: `photo|${k}|${wave}`, cw: 480, ch: 600, draw: (p) => drawPhoto(p, k, wave), x: PHOTO[0], y: PHOTO[1], z: PHOTO[2], w: 0.24, h: 0.3, rot: -0.04 });
  }
};
