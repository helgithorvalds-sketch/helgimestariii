// Row 20's on-screen arrows (the Skotlisti's "straumörvarnar styttast"): yellow board arrows laid along the flood's
// current over the fan, drawn in screen space from their world ends through the shot's own lens, so they sit on the
// water as the lens pushes in (they sit near the frame's middle, so the push hardly moves them). Each is the distance
// the water runs in a fixed time along the flood's own line, so it shortens as the flood slows (slowFactor of the
// shot's slowing) and is shortest through the held question.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { Arrow } from "../../shared/overlays/board";
import type { Cam, V3 } from "../../shared/camera";
import { floodX, slowFactor } from "./geo";
import { camAt, shotAt, stateAt } from "./story";

/** where each arrow's tail sits on the water (world x, z; on the fan through the whole shot, q 0.3-0.97) */
const LANES: [number, number][] = [[80, 461], [174, 681], [272, 725]];
/** an arrow's length (m of the current) at full speed */
const RUN = 115;

const lens = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.3, 20000);
/** world point p on the 1080 x 1920 frame through camera c */
const onScreen = (c: Cam, p: V3): [number, number] => {
  lens.fov = c.fov; lens.updateProjectionMatrix();
  lens.position.set(...c.pos); lens.up.set(0, 1, 0); lens.lookAt(...c.look); lens.rotateZ(c.roll); lens.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(lens);
  return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1920];
};

export const FlowArrows: React.FC<{ f: number; row: number }> = ({ f, row }) => {
  const s = shotAt(f);
  if (s.row !== row) return null;
  const c = camAt(s.id, f), st = stateAt(s.id, f), L = RUN * slowFactor(st.slow);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {LANES.map(([x, z], i) => {
          const [x0, y0] = onScreen(c, [x, 2, z]), [x1, y1] = onScreen(c, [x + floodX(z + L) - floodX(z), 2, z + L]);
          return <Arrow key={i} f={f} a={s.a + 4 + 3 * i} x0={x0} y0={y0} x1={x1} y1={y1} w={24} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
