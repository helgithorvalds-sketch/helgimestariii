// ChapterFilm: every chapter's film (moved from Kafli01.tsx, which was ~90 % the Geysir short's Geysir.tsx; Geysir, the
// frozen reference, keeps its own). Per frame: the 3D shots under it (two across a crossfade), each one World posed
// for its shot and drawn through the post chain (ink -> lens blur -> bloom -> neutral tone map -> grade), the flat
// overlay layer (captions, slams, the explainer boards) and the white flashes. Board shots have no 3D layer.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./look/ink";
import { LensBlur } from "./look/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./look/grade";
import { CARD_K, CARD_GAIN } from "./look/cardshade";
import type { Light } from "./look/lights";
import type { V3 } from "./camera";
import "../fonts";

/** a chapter's world: one scene graph that update() poses for shot `id` at frame f (camera, light, cast), returning
 *  the point the lens focuses on when the shot's lens key names none */
export type FilmWorld = { root: THREE.Object3D; update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 };
/** what the film reads of a chapter's timeline (story.ts) */
export type FilmTimeline = {
  /** the shots by id - 1: each one's light picks its grade */
  SHOTS: { light: Light }[];
  /** white flashes: 4 frames from each */
  FLASHES: number[];
  layersAt: (f: number) => { id: number; alpha: number }[];
  dofAt: (f: number) => { cInf: number; focus?: (f: number) => V3 };
  is3D: (id: number) => boolean;
};
export type FilmProps = {
  /** makes the chapter's World (one per 3D layer on screen) */
  world: () => FilmWorld;
  timeline: FilmTimeline;
  Overlays: React.FC;
  /** the ink's fade distances (m): keep it on far silhouettes as long as the world's scale needs */
  inkFade: { fadeNear: number; fadeFar: number };
  /** the page behind the layers: on board shots, and on 3D shots (seen through a crossfade) */
  bg: { board: string; shot: string };
};

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number; world: FilmProps["world"]; timeline: FilmTimeline; inkFade: FilmProps["inkFade"] }> = ({ id, world: makeWorld, timeline, inkFade }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => makeWorld(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera, inkFade),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => fx.ink.dispose(), [fx]);
  // a world sets the shared card gain per light (applyLook: night faces dimmer); give the Geysir default back on
  // unmount so it never leaks into another composition in the same page (Remotion Studio)
  useEffect(() => () => { CARD_K.uGain.value = CARD_GAIN; }, []);
  const post = useMemo(() => (
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore — postprocessing child typing
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const target = world.update(id, f, cam, scene);
  noInkFallback(world.root);
  const d = timeline.dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, timeline.SHOTS[id - 1].light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; alpha: number } & Pick<FilmProps, "world" | "timeline" | "inkFade">> = ({ id, alpha, ...rest }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    {/* far: the worlds set the lens per shot (World.update); this is only the first frame's */}
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.1, far: 4000 }}>
      <Inner id={id} {...rest} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const ChapterFilm: React.FC<FilmProps> = ({ world, timeline, Overlays, inkFade, bg }) => {
  const f = useCurrentFrame();
  let flash = 0;
  for (const fl of timeline.FLASHES) if (f >= fl && f < fl + 4) flash = [1, 0.75, 0.45, 0.2][f - fl];
  const layers = timeline.layersAt(f);
  const board = !layers.some((l) => timeline.is3D(l.id));
  return (
    <AbsoluteFill style={{ background: board ? bg.board : bg.shot }}>
      {layers.filter((l) => timeline.is3D(l.id)).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} alpha={l.alpha} world={world} timeline={timeline} inkFade={inkFade} />)}
      <Overlays />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
    </AbsoluteFill>
  );
};
