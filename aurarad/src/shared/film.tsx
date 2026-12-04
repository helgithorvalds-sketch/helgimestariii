// The chapter frame: shots keyed to the narration's words, a 2D camera (creeping holds, smootherstep glides and small
// rolls, as the natturufraedi look), and the full-frame stage every shot draws into (1080 x 1920, 30 fps).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { sm, mix } from "./anim";
import { frameOf, wordAt, type Word } from "./timing";

export const W = 1080, H = 1920;

/** word lookups for one chapter's words.json: the frame a word starts (nth occurrence), and ends */
export const wordsOf = (words: Word[]) => ({
  at: (text: string, nth = 0) => frameOf(wordAt(words, text, nth)),
  end: (text: string, nth = 0) => Math.round(wordAt(words, text, nth).end * 30),
  total: Math.round(words[words.length - 1].end * 30) + 18,
});

/** a camera pose: zoom (1 = frame), centre of interest (x, y in frame px), roll (deg) */
export type Pose = { z?: number; x?: number; y?: number; r?: number };
const full = (p: Pose) => ({ z: p.z ?? 1, x: p.x ?? W / 2, y: p.y ?? H / 2, r: p.r ?? 0 });

/** Moves the stage from pose `a` to pose `b` over frames [fa, fb] (smootherstep): the point (x, y) of the stage is
 *  brought to the frame's centre at zoom z, rolled r degrees. */
export const Cam: React.FC<{ f: number; fa: number; fb: number; a: Pose; b?: Pose; children: React.ReactNode; bg?: string }> = ({ f, fa, fb, a, b, children, bg }) => {
  const A = full(a), B = full(b ?? a), t = sm(f, fa, fb);
  const z = mix(A.z, B.z, t), x = mix(A.x, B.x, t), y = mix(A.y, B.y, t), r = mix(A.r, B.r, t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: bg }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0",
        transform: `translate(${W / 2}px, ${H / 2}px) rotate(${r}deg) scale(${z}) translate(${-x}px, ${-y}px)` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** a shot: from frame `at` until the next shot; `draw(f, t)` gets the absolute frame and the frame within the shot */
export type Shot = { at: number; id: string; draw: (f: number, t: number, len: number) => React.ReactNode };

export const Shots: React.FC<{ shots: Shot[]; total: number }> = ({ shots, total }) => {
  const f = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < shots.length; k++) if (shots[k].at <= f) i = k;
  const s = shots[i], end = i + 1 < shots.length ? shots[i + 1].at : total;
  // a 3-frame white flash softens a cut into a new place (the Mark Rober jump-cut, not a fade)
  const flash = Math.max(0, 1 - (f - s.at) / 3) * (i > 0 && shots[i - 1].id.split(":")[0] !== s.id.split(":")[0] ? 0.35 : 0);
  return (
    <AbsoluteFill>
      {s.draw(f, f - s.at, end - s.at)}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

export const shotIdAt = (shots: Shot[], f: number) => { let i = 0; for (let k = 0; k < shots.length; k++) if (shots[k].at <= f) i = k; return shots[i].id; };
