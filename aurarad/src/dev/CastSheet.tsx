import React from "react";
import { AbsoluteFill } from "remotion";
import { Toon } from "../shared/Toon";
import { drawSoley, drawKari, drawAmma } from "../shared/cast/recurring";
import type { Expr } from "../shared/look/toon";

export const CAST_FRAMES = 1;
const EX: Expr[] = ["curious", "shock", "grin", "nervous", "relief_open", "stern"];
export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#f6e7c8" }}>
    {EX.map((e, i) => <Toon key={"s" + e} x={100 + i * 176} y={600} h={520} dep={"s" + e} draw={(p) => drawSoley(p, e)} />)}
    {EX.map((e, i) => <Toon key={"k" + e} x={100 + i * 176} y={1200} h={520} dep={"k" + e} draw={(p) => drawKari(p, e)} />)}
    {EX.map((e, i) => <Toon key={"a" + e} x={100 + i * 176} y={1800} h={520} dep={"a" + e} draw={(p) => drawAmma(p, e, "gomul")} />)}
  </AbsoluteFill>
);
