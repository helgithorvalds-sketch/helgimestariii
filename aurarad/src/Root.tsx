import React from "react";
import { Composition } from "remotion";
import { GlyphTest, GLYPH_FRAMES } from "./dev/GlyphTest";
import { CastSheet, CAST_FRAMES } from "./dev/CastSheet";

export const Root: React.FC = () => (
  <>
    <Composition id="GlyphTest" component={GlyphTest} durationInFrames={GLYPH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={CAST_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
