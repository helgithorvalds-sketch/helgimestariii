import React from "react";
import { Composition } from "remotion";
import { GlyphTest, GLYPH_FRAMES } from "./dev/GlyphTest";
import { CastSheet, CAST_FRAMES } from "./dev/CastSheet";
import { Kafli01, KAFLI01_FRAMES } from "./kaflar/kafli01/Kafli01";
import { Kafli02, KAFLI02_FRAMES } from "./kaflar/kafli02/Kafli02";

export const Root: React.FC = () => (
  <>
    <Composition id="GlyphTest" component={GlyphTest} durationInFrames={GLYPH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={CAST_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli01" component={Kafli01} durationInFrames={KAFLI01_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Kafli02" component={Kafli02} durationInFrames={KAFLI02_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
