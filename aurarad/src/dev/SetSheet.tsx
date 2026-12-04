import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Stofa, Bud, Fisk, Gata, Brekka, Board, FLOOR } from "../shared/sets";
import { Toon } from "../shared/Toon";
import { drawSoley, drawKari, drawAmma } from "../shared/cast/recurring";
import { Coin, Note, Phone, Calendar, CandyBag, Jar, Building, Snowball, Pizza } from "../shared/props";

export const SET_FRAMES = 7;
const P: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
export const SetSheet: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={1}><Stofa /><Toon x={300} y={FLOOR.stofa} h={900} dep="a" draw={(p) => drawAmma(p, "smile", "gomul", { mode: "sit" })} /><Toon x={760} y={FLOOR.stofa} h={900} dep="s" draw={(p) => drawSoley(p, "curious")} /></Sequence>
    <Sequence from={1} durationInFrames={1}><Bud /><Toon x={400} y={FLOOR.bud} h={1000} dep="k" draw={(p) => drawKari(p, "grin")} /></Sequence>
    <Sequence from={2} durationInFrames={1}><Fisk /><Toon x={540} y={FLOOR.fisk} h={1000} dep="s2" draw={(p) => drawSoley(p, "nervous")} /></Sequence>
    <Sequence from={3} durationInFrames={1}><Gata /><Toon x={540} y={FLOOR.gata} h={800} dep="k2" draw={(p) => drawKari(p, "shock")} /></Sequence>
    <Sequence from={4} durationInFrames={1}><Brekka /><P><g transform="translate(540 1200)"><Snowball r={200} spin={30} /></g></P></Sequence>
    <Sequence from={5} durationInFrames={1}><Board><P>
      <g transform="translate(200 300)"><Coin /></g><g transform="translate(600 300)"><Note /></g>
      <g transform="translate(200 700)"><Calendar month="JÚNÍ" day="1" /></g><g transform="translate(540 700)"><CandyBag /></g><g transform="translate(860 700)"><Jar fill={0.6} label="SJÓÐUR" /></g>
      {(["spitali", "skoli", "vegur", "logregla", "sundlaug", "slokkvi"] as const).map((k, i) => <g key={k} transform={`translate(${190 + (i % 3) * 350} ${1150 + Math.floor(i / 3) * 420})`}><Building kind={k} label={k.toUpperCase()} /></g>)}
    </P></Board></Sequence>
    <Sequence from={6} durationInFrames={1}><Board><P><g transform="translate(540 600)"><Pizza gone={[2]} /></g><g transform="translate(540 1300)"><Phone /></g></P></Board></Sequence>
  </AbsoluteFill>
);
