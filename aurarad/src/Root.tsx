import React from "react";
import { Composition } from "remotion";
import { CastSheet, CAST_FRAMES } from "./dev/CastSheet";
import { SetSheet, SET_FRAMES } from "./dev/SetSheet";

export const Root: React.FC = () => (
  <>
    <Composition id="CastSheet" component={CastSheet} durationInFrames={CAST_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SetSheet" component={SetSheet} durationInFrames={SET_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
