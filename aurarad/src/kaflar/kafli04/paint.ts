// Kafli 4's painted textures for the snowy hill (brekka.ts): the snow near the lens (soft wind ripples in a pale blue,
// a few sparkles), the snowball's rolled-up layers, the wooden age signs (17, 27, 47, 67 ÁRA), the mittens round the
// little snowball (a card). Every key is this chapter's (akey: "a04:..."); every word is Icelandic.
import { ctex } from "../../shared/look/paint";
import type { Pen } from "../../shared/look/toon";
import { akey } from "./geo";

const INK = "#241726";
/** snow near the lens (512 x 512, 6 m a tile): near-white with long soft wind ripples in pale blue and a few sparkles;
 *  the material's colour multiplies it */
export const snowTex = () => ctex(akey("snow"), 512, 512, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const y = r() * 512, x = r() * 512, len = 120 + r() * 220, a = -0.12 + r() * 0.24;
    g.strokeStyle = `rgba(150,180,225,${0.1 + r() * 0.1})`; g.lineWidth = 3 + r() * 5; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y + Math.sin(a) * len - 14, x + len, y + Math.sin(a) * len); g.stroke();
  }
  for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(170,195,235,0.12)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 60, 10 + r() * 20, r() * 0.4, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
/** the snowball's rolled layers (512 x 256 round the ball): white with wavy bands of pale blue where the snow wound
 *  on, a few lumps */
export const ballTex = () => ctex(akey("ball"), 512, 256, (g, r) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 9; i++) {
    const y0 = 20 + i * 26 + r() * 8;
    g.strokeStyle = `rgba(140,175,225,${0.22 + r() * 0.14})`; g.lineWidth = 4 + r() * 4;
    g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y0 + 7 * Math.sin(x / 40 + i * 1.7)); g.stroke();
  }
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(160,190,235,0.25)"; g.beginPath(); g.arc(r() * 512, r() * 256, 4 + r() * 9, 0, 7); g.fill(); }
});
/** an age sign's board (512 x 220): weathered wood, the age in dark paint */
export const ageSignTex = (text: string) => ctex(akey("ageSign:" + text), 512, 220, (g, r) => {
  g.fillStyle = "#c98f55"; g.fillRect(0, 0, 512, 220);
  for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(90,55,30,0.25)"; g.fillRect(0, i * 44 + 42, 512, 3); }
  for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(110,70,40,0.18)"; g.lineWidth = 2; const y = r() * 220; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y); g.stroke(); }
  g.fillStyle = "#f4f7fb"; g.fillRect(0, 0, 512, 16);
  let s = 132; g.font = `900 ${s}px sans-serif`; while (g.measureText(text).width > 440) { s -= 4; g.font = `900 ${s}px sans-serif`; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#3a2418"; g.fillText(text, 256, 120);
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 502, 210);
});
/** red lopi mittens cupping a snowball (drawn on a 512 x 384 card; the ball itself is the world's, showing between
 *  them): two mittens either side of the middle, their thumbs over its front, white pattern bands, cuffs running out
 *  toward the lens's bottom corners */
export const fxMittens = (p: Pen) => {
  const mitten = (s: number) => {
    // drawn as the right-hand mitten, mirrored for the left
    const X = (x: number) => (s > 0 ? x : 512 - x), P = (pts: [number, number][]) => pts.map(([x, y]) => [X(x), y] as [number, number]);
    p.poly(P([[352, 288], [446, 276], [512, 372], [430, 384]]), "#2f5d8f", 6);               // the cuff, out to the corner
    p.ell(X(392), 206, 82, 100, "#c8402f", 7);                                                // the mitten
    p.poly(P([[324, 236], [462, 236], [466, 258], [320, 258]]), "#f4efe3", 0);                // its pattern band
    for (let i = -3; i <= 3; i++) p.dot(X(392 + i * 19), 222, 5, "#f4efe3");
    p.ell(X(318), 232, 34, 22, "#c8402f", 6, 0, 360, s * -0.5);                               // the thumb over the ball
  };
  mitten(-1); mitten(1);
};
/** the months, for the calendar flipping on the wall (row 5) */
export const MONTHS = ["JANÚAR", "FEBRÚAR", "MARS", "APRÍL", "MAÍ", "JÚNÍ", "JÚLÍ", "ÁGÚST", "SEPTEMBER", "OKTÓBER", "NÓVEMBER", "DESEMBER"] as const;
/** a page of the wall calendar (drawn on a 384 x 540 card, as Kafli 2's calendar texture): the month on its red head,
 *  the day big below it, the grid of days */
export const fxCalendar = (p: Pen, month: string, day: string) => {
  const g = p.g;
  g.fillStyle = "#f7f3ea"; g.fillRect(0, 0, 384, 540);
  g.fillStyle = "#c8402f"; g.fillRect(0, 34, 384, 92);
  let s = 62; g.font = `900 ${s}px sans-serif`; while (g.measureText(month).width > 350) { s -= 2; g.font = `900 ${s}px sans-serif`; }
  g.fillStyle = "#f7f3ea"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(month, 192, 82);
  g.fillStyle = INK; g.font = "900 230px sans-serif"; g.fillText(day, 192, 270);
  g.fillStyle = "rgba(36,23,38,0.28)"; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) g.fillRect(30 + j * 47, 400 + i * 24, 34, 14);
  g.fillStyle = "#8a8f9a"; for (let x = 60; x < 384; x += 66) { g.beginPath(); g.arc(x, 16, 8, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 376, 532);
};
