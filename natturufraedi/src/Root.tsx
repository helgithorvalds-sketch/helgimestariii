import React from "react";
import { Composition } from "remotion";
import { GeysirShort, GEYSIR_FRAMES } from "./kaflar/geysir/Geysir";
import { Kafli01, KAFLI01_FRAMES } from "./kaflar/kafli01/Kafli01";
import { Kafli02, KAFLI02_FRAMES } from "./kaflar/kafli02/Kafli02";
import { Kafli03, KAFLI03_FRAMES } from "./kaflar/kafli03/Kafli03";
import { Kafli04, KAFLI04_FRAMES } from "./kaflar/kafli04/Kafli04";
import { Kafli05, KAFLI05_FRAMES } from "./kaflar/kafli05/Kafli05";
import { Kafli06, KAFLI06_FRAMES } from "./kaflar/kafli06/Kafli06";
import { Kafli07, KAFLI07_FRAMES } from "./kaflar/kafli07/Kafli07";
import { GlyphTest, GLYPH_FRAMES } from "./dev/GlyphTest";
import { CastSheet, CAST_FRAMES } from "./dev/CastSheet";

export const Root: React.FC = () => (
  <>
    <Composition id="GeysirShort" component={GeysirShort} durationInFrames={GEYSIR_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ audio: false }} />
    <Composition id="Kafli01" component={Kafli01} durationInFrames={KAFLI01_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli02" component={Kafli02} durationInFrames={KAFLI02_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli03" component={Kafli03} durationInFrames={KAFLI03_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli04" component={Kafli04} durationInFrames={KAFLI04_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli05" component={Kafli05} durationInFrames={KAFLI05_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli06" component={Kafli06} durationInFrames={KAFLI06_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli07" component={Kafli07} durationInFrames={KAFLI07_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GlyphTest" component={GlyphTest} durationInFrames={GLYPH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={CAST_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
