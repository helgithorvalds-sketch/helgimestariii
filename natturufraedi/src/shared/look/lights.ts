// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
/** every light a shot can ask for (Geysir uses day / golden; Heimaey adds night and the eruption; Kafli 2 adds the
 *  overcast winter day and the daylight inside a car; Kafli 3 adds the evening in Sóley's room; the daylight pack
 *  (Task 0.3) adds the clear day, the warm day (Kafli 3's August on Ok) and the mist: DAYLIGHT; Kafli 4 adds 1930,
 *  "fortid": a daylight preset whose grade is a warm sepia, for Reykjavík in 1930, and "salur", the machine hall under
 *  its lamps deep in the rock; Kafli 5 adds "aurora", the night under the northern lights: spec 7.5's aurora green;
 *  Kafli 7 adds "gotuljos", Heimaey's night street under its lamps, "rokkur", the dusk on the puffin slope (a daylight
 *  preset), and "underwater", the sea off the islands, with its caustics) */
export type Light = "day" | "golden" | "night" | "eruption" | "overcast" | "cabin" | "evening" | "clearday" | "warmday" | "mist" | "fortid" | "salur" | "aurora"
  | "gotuljos" | "rokkur" | "underwater";
/** the daylight pack's presets (Task 0.3, the plan's Daylight look rules), for every daylight world to opt into:
 *  - a near-neutral key (|r - b| <= 0.08: the warmth goes in the grade's highlights, never in the albedo multiply);
 *  - the shade lifted to >= [0.40, 0.40, 0.48], so a shadow on warm ground reads as shadow, not navy paint;
 *  - the fog is the sky's horizon stop, a mid-saturated blue (luma <= 0.8, saturation >= 0.15): never white;
 *  - inkFog: fully fogged ink turns ~85 % to the fog (the mist's 100 %), so lines dissolve into the haze;
 *  - albedo saturation ~1 (no boost that turns warm grey to brown).
 *  A world gives them a fog far at its horizon (full fog only there), depth of field on every outdoor shot (rig.ts
 *  daylightDof) and a low key (el 14-18) on aerials over flat land. Kafli 1 and Geysir never use them. */
export const DAYLIGHT: readonly Light[] = ["clearday", "warmday", "mist", "fortid", "rokkur"];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
  /** character card gain (cardshade CARD_K.uGain; Geysir leaves it at 1.03): night faces sit lower than day faces */
  charGain?: number;
  /** the daylight pack: how far fully fogged ink turns to the fog colour (ink.ts InkFrame.fog; unset = the pilot's
   *  0.3). applyLook hands it to the ink through scene.userData.ink when a world passes its scene */
  inkFog?: number;
  /** opt-in (Kafli 7, underwater): the dancing net of light the surface throws on what lies under it (look/caustics.ts
   *  withCaustics): its cell size in metres, its strength (added light, x the albedo) and its drift speed */
  caustics?: { scale: number; strength: number; speed: number };
};
export const LIGHTS: Record<Light, LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7,
    lit: [1.5, 0.68, 0.24], shade: [0.15, 0.15, 0.3], lift: [0.04, 0.06, 0.17], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0006, normalBias: 0.03,
  },
  // cool blue moonlight; sky #0d1b3d (zenith) -> #2a3f73 (horizon). Lit faces stay readable (~.35-.45 on screen),
  // shade sinks to deep blue-violet; cards get a cool tint and a lower gain so faces do not glow in the dark.
  night: {
    az: 125, el: 38,
    lit: [0.4, 0.5, 0.82], shade: [0.11, 0.12, 0.25], lift: [0.02, 0.03, 0.08], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.7, 0.8, 1.0], charShade: 0.82, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.72, 0.78, 1.0],
    blob: [0.5, 0.52, 0.66], actorShadow: false,
    top: "#0d1b3d", hor: "#2a3f73", skyCurve: [0.0, 0.5, 0.6], fog: "#1d2c58", fogNear: 60, fogFar: 900, sunDisc: "#000000",
    sunCol: "#9fb4ff", sunI: 1.0, sky: "#2a3f73", ground: "#141a2e", hemiI: 0.3,
    bias: -0.0004, normalBias: 0.02, charGain: 0.8,
  },
  // the night preset plus an orange key from the fissure (#ff7a2a); world.ts aims it from the fire, not the camera.
  // The kvika itself is HDR emissive (> 1), so the bloom (threshold 1.0) catches it.
  eruption: {
    az: 10, el: 14,
    lit: [1.62, 0.7, 0.26], shade: [0.14, 0.15, 0.3], lift: [0.03, 0.03, 0.09], lambert: 0.4, sideK: 0.84, term: 0.08,
    charTint: [1.0, 0.64, 0.42], charShade: 0.8, charGrad: 0.12, bodyGrad: 0.28, sideTint: [0.7, 0.74, 1.0],
    blob: [0.5, 0.48, 0.62], actorShadow: false,
    top: "#0d1b3d", hor: "#2a3f73", skyCurve: [0.0, 0.5, 0.6], fog: "#23284f", fogNear: 60, fogFar: 1000, sunDisc: "#000000",
    sunCol: "#ff7a2a", sunI: 3.0, sky: "#2a3f73", ground: "#1a1424", hemiI: 0.3,
    bias: -0.0004, normalBias: 0.02, charGain: 0.88,
  },
  // an overcast winter day (Kafli 2's skafrenningur): a weak, high, cool key through the cloud, shade lifted close to
  // the lit side (soft shadows, form from the ink and a soft terminator), a pale grey sky and fog; snow stays white in
  // the light and blue-grey in the shade
  overcast: {
    az: 40, el: 30,
    lit: [1.02, 1.05, 1.12], shade: [0.55, 0.61, 0.78], lift: [0.05, 0.06, 0.1], lambert: 0.3, sideK: 0.9, term: 0.35,
    charTint: [0.94, 0.96, 1.02], charShade: 0.9, charGrad: 0.05, bodyGrad: 0.16, sideTint: [0.9, 0.93, 1.0],
    blob: [0.7, 0.72, 0.8], actorShadow: false,
    top: "#66707e", hor: "#bcc3cc", skyCurve: [0.0, 0.5, 0.6], fog: "#c1c8d1", fogNear: 30, fogFar: 340, sunDisc: "#000000",
    sunCol: "#eef2ff", sunI: 1.6, sky: "#e6ebf2", ground: "#b8bcc4", hemiI: 0.7,
    bias: -0.0004, normalBias: 0.02, charGain: 0.98,
  },
  // daylight inside a car (Kafli 2's bíll): the whole sky through the glass, warmed by the seats; the shade stays close
  // to the lit side and warm-grey (not the outdoor navy), so faces and upholstery read; outside the windows is day
  cabin: {
    az: 75, el: 30,
    lit: [1.45, 1.38, 1.25], shade: [0.6, 0.55, 0.56], lift: [0.06, 0.05, 0.06], lambert: 0.3, sideK: 0.88, term: 0.3,
    charTint: [1.0, 0.96, 0.92], charShade: 0.9, charGrad: 0.05, bodyGrad: 0.16, sideTint: [0.96, 0.93, 0.92],
    blob: [0.7, 0.66, 0.64], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.0, sky: "#e8e0d4", ground: "#8a7a68", hemiI: 0.7,
    bias: -0.0004, normalBias: 0.02, charGain: 1.0,
  },
  // evening in a room (Kafli 3, Sóley's room; Kafli 5 and 10 reuse it): the key is the warm lamp, the shade the cool
  // blue dusk through the window, so faces and furniture split warm / cool; the cast throw shadows on the walls
  evening: {
    az: 110, el: 32,
    lit: [1.46, 1.12, 0.74], shade: [0.26, 0.26, 0.48], lift: [0.04, 0.04, 0.1], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.86, 0.72], charShade: 0.84, charGrad: 0.09, bodyGrad: 0.24, sideTint: [0.78, 0.8, 1.0],
    blob: [0.55, 0.5, 0.6], actorShadow: true,
    top: "#1d2a5a", hor: "#3e4f86", skyCurve: [0.0, 0.5, 0.6], fog: "#2c3156", fogNear: 40, fogFar: 200, sunDisc: "#000000",
    sunCol: "#ffcf96", sunI: 2.2, sky: "#5a6aa0", ground: "#6a4a3a", hemiI: 0.45,
    bias: -0.0004, normalBias: 0.02, charGain: 0.97,
  },
  // ---- the daylight pack (Task 0.3): see DAYLIGHT ----
  // a clear day (Kafli 2's sandur, today and 1996): a near-neutral sun from beside the lens, the shade a lifted cool
  // grey-blue, a mid haze-blue horizon that the far land fades into; ink dissolves into it
  clearday: {
    az: 115, el: 28,
    lit: [1.5, 1.48, 1.44], shade: [0.46, 0.46, 0.505], lift: [0.04, 0.04, 0.06], lambert: 0.35, sideK: 0.86, term: 0.2, // (shade near-neutral, as warmday's: a bluer one reads navy and violet on grey ground)
    charTint: [1.0, 0.96, 0.94], charShade: 0.88, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.92, 0.98],
    blob: [0.6, 0.6, 0.68], actorShadow: false,
    top: "#3a78cc", hor: "#9fb4d4", skyCurve: [0.0, 0.5, 0.6], fog: "#9fb4d4", fogNear: 400, fogFar: 12000, sunDisc: "#000000",
    sunCol: "#fff6ec", sunI: 2.8, sky: "#dcecff", ground: "#8c8a86", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015, inkFog: 0.85,
  },
  // a warm day (Kafli 3's August afternoon on Ok): the same near-neutral key (the gold is the grade's), the shade
  // lifted, a haze-blue horizon (saturated enough that the grade never takes it to a pale band)
  warmday: {
    az: 115, el: 26,
    // (shade neutral: on Ok's grey even a slightly bluer one read violet-navy in the crater's shade wall; Kafli 3 is
    // this preset's only user, Task 3.2 look round 2)
    lit: [1.53, 1.49, 1.46], shade: [0.48, 0.48, 0.48], lift: [0.04, 0.04, 0.045], lambert: 0.35, sideK: 0.86, term: 0.18,
    charTint: [1.0, 0.95, 0.9], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.9, 0.9, 0.98],
    blob: [0.6, 0.58, 0.66], actorShadow: false,
    top: "#3f78c8", hor: "#a0b3d2", skyCurve: [0.0, 0.5, 0.6], fog: "#a0b3d2", fogNear: 600, fogFar: 40000, sunDisc: "#000000",
    sunCol: "#fff2e2", sunI: 3.0, sky: "#d8e2f0", ground: "#8c8a86", hemiI: 0.5,
    bias: -0.00025, normalBias: 0.015, inkFog: 0.85,
  },
  // mist on a mountainside (Kafli 3, row 1): soft light from everywhere (lit and shade close, no hard shadows), a
  // blue-grey mist that is also the sky; the ink goes wholly into it, so the land and the far end of a line dissolve
  mist: {
    az: 60, el: 40,
    lit: [1.15, 1.13, 1.1], shade: [0.78, 0.78, 0.82], lift: [0.05, 0.05, 0.07], lambert: 0.25, sideK: 0.92, term: 0.4,
    charTint: [0.96, 0.97, 1.0], charShade: 0.92, charGrad: 0.05, bodyGrad: 0.14, sideTint: [0.94, 0.95, 1.0],
    blob: [0.72, 0.72, 0.78], actorShadow: false,
    top: "#b2bdce", hor: "#a3afc2", skyCurve: [0.0, 0.5, 0.6], fog: "#a3afc2", fogNear: 4, fogFar: 90, sunDisc: "#000000",
    sunCol: "#eef2f8", sunI: 1.2, sky: "#dfe5ee", ground: "#9a9a98", hemiI: 0.8,
    bias: -0.0004, normalBias: 0.02, charGain: 0.98, inkFog: 1.0,
  },
  // the machine hall deep in the rock (Kafli 4, row 28): warm lamps from above, the shade a near-neutral grey (the
  // evening's dusk blue turned the hall's grey rock violet); no sky, a dark warm fog far down the hall
  salur: {
    az: 110, el: 40,
    lit: [1.32, 1.16, 0.96], shade: [0.42, 0.4, 0.4], lift: [0.04, 0.035, 0.03], lambert: 0.4, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.92, 0.84], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.92, 0.9, 0.9],
    blob: [0.55, 0.52, 0.5], actorShadow: false,
    top: "#3a3430", hor: "#4a423c", skyCurve: [0.0, 0.5, 0.6], fog: "#3a3430", fogNear: 120, fogFar: 600, sunDisc: "#000000",
    sunCol: "#ffe2b8", sunI: 2.0, sky: "#8a7a6a", ground: "#5a5048", hemiI: 0.45,
    bias: -0.0004, normalBias: 0.02, charGain: 0.97,
  },
  // the northern lights (Kafli 5: Akureyri on a January night, and Sóley's dark room lit through its window): spec 7.5's
  // aurora green. A dim green-cyan key from the sky (snow lit pale green, never white), the shade a deep teal-navy (its
  // green never under its red: no violet), faces a little green and dimmer than by day; a dark night sky with a teal
  // horizon (the curtains themselves are the set's HDR light, the bloom's); nothing anywhere magenta
  aurora: {
    az: 115, el: 34,
    lit: [0.26, 0.52, 0.46], shade: [0.06, 0.1, 0.19], lift: [0.02, 0.035, 0.06], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [0.86, 1.0, 0.94], charShade: 0.82, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.62, 0.92, 0.86],
    blob: [0.45, 0.55, 0.6], actorShadow: false,
    top: "#081530", hor: "#173a4c", skyCurve: [0.0, 0.5, 0.6], fog: "#173a4c", fogNear: 400, fogFar: 26000, sunDisc: "#000000",
    sunCol: "#9fffd0", sunI: 1.0, sky: "#1f4a5a", ground: "#101a2a", hemiI: 0.3,
    bias: -0.0004, normalBias: 0.02, charGain: 0.86,
  },
  // Heimaey's street at night (Kafli 7: the puffling rescue): the pilot's night sky and fog, the key a dim warm street
  // lamp from above and beside the lens (sodium-warm, as the eruption's fire key is orange), the shade the night's navy;
  // the lamps' own pools and glow carry the light, the cards' tint keeps faces and reflective vests warm and readable;
  // the cast throw lamp shadows on the wet street
  gotuljos: {
    az: 115, el: 48,
    lit: [1.02, 0.76, 0.46], shade: [0.11, 0.12, 0.25], lift: [0.02, 0.03, 0.08], lambert: 0.38, sideK: 0.84, term: 0.16,
    charTint: [1.0, 0.86, 0.7], charShade: 0.82, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.72, 0.78, 1.0],
    blob: [0.5, 0.5, 0.64], actorShadow: true,
    top: "#0d1b3d", hor: "#2a3f73", skyCurve: [0.0, 0.5, 0.6], fog: "#1d2c58", fogNear: 60, fogFar: 900, sunDisc: "#000000",
    sunCol: "#ffc47a", sunI: 2.4, sky: "#2a3f73", ground: "#1a1626", hemiI: 0.3,
    bias: -0.0004, normalBias: 0.02, charGain: 0.9,
  },
  // dusk on Heimaklettur's puffin slope, and over the harbour as the lights come on (Kafli 7): a daylight-pack preset (a
  // near-neutral, dimmer key; the shade lifted near-neutral; the fog the horizon's peach), so the slope keeps its forms
  // while the sky, the grade's warm highlights and cool shadows and a heavy vignette make it dusk
  rokkur: {
    az: 115, el: 22,
    lit: [1.02, 0.97, 0.96], shade: [0.44, 0.44, 0.48], lift: [0.04, 0.04, 0.06], lambert: 0.38, sideK: 0.86, term: 0.2,
    charTint: [1.0, 0.92, 0.86], charShade: 0.86, charGrad: 0.09, bodyGrad: 0.24, sideTint: [0.86, 0.88, 1.0],
    blob: [0.56, 0.56, 0.66], actorShadow: false,
    top: "#2b4178", hor: "#dba27c", skyCurve: [0.0, 0.5, 0.6], fog: "#dba27c", fogNear: 600, fogFar: 9000, sunDisc: "#000000",
    sunCol: "#ffd8b0", sunI: 1.8, sky: "#8a9cc4", ground: "#5c5a50", hemiI: 0.45,
    bias: -0.0004, normalBias: 0.02, charGain: 0.92, inkFog: 0.85,
  },
  // under the sea off the islands (Kafli 7: the food chain): the light comes from the surface above (high), blue-green
  // (the water takes the red first), the shade a deep blue, the fog the water itself (everything far sinks into it);
  // the surface throws caustics on the sand and the things on it (look/caustics.ts). Simplified by depth and colour:
  // a deep blue gradient, the light on the subjects
  underwater: {
    az: 130, el: 66,
    lit: [0.62, 1.04, 1.12], shade: [0.07, 0.17, 0.3], lift: [0.02, 0.05, 0.09], lambert: 0.4, sideK: 0.86, term: 0.22,
    charTint: [0.8, 0.96, 1.0], charShade: 0.84, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.62, 0.86, 1.0],
    blob: [0.45, 0.6, 0.72], actorShadow: false,
    top: "#8fe0ee", hor: "#0f4878", skyCurve: [0.0, 0.5, 0.6], fog: "#0f4878", fogNear: 3, fogFar: 46, sunDisc: "#000000",
    sunCol: "#bff4ff", sunI: 2.0, sky: "#6fc6dc", ground: "#0a2440", hemiI: 0.5,
    bias: -0.0004, normalBias: 0.02, charGain: 0.92, caustics: { scale: 2.4, strength: 0.75, speed: 0.35 },
  },
  // 1930 (Kafli 4: Reykjavík, Þvottalaugar, Austurbæjarskóli on 9 November 1930): a daylight preset by the pack's rules
  // (a near-neutral key, the shade lifted, the fog the horizon's haze blue); the past's warm sepia is its grade's
  fortid: {
    az: 115, el: 24,
    lit: [1.5, 1.47, 1.44], shade: [0.46, 0.45, 0.49], lift: [0.04, 0.04, 0.06], lambert: 0.35, sideK: 0.86, term: 0.2,
    charTint: [1.0, 0.96, 0.92], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.92, 0.92, 0.98],
    blob: [0.6, 0.58, 0.64], actorShadow: false,
    top: "#5579b4", hor: "#a7b5c8", skyCurve: [0.0, 0.5, 0.6], fog: "#a7b5c8", fogNear: 600, fogFar: 30000, sunDisc: "#000000",
    sunCol: "#fff4e6", sunI: 2.8, sky: "#dde6f2", ground: "#8c8a86", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015, inkFog: 0.85,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<Light, WorldLook> = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  night: {
    sky: { c: ["#2a3f73", "#23376a", "#1b2d5a", "#132349", "#0d1b3d"], e: [0, 4, 10, 22, 45] },
    water: { near: "#1a3060", mid: "#152852", far: "#22386a", crest: "#5d78b8", trough: "#0b1736", glint: "#c8d8ff", shade: [0.4, 0.46, 0.7] },
    cloud: { lit: "#566ea6", mid: "#3a4e84", shade: "#22305e" },
    bounce: [0, 0, 0],
    sat: 1.0,
  },
  eruption: {
    // the same night sky with a warmer, blue-violet horizon (kept off magenta, as are the fog and the cloud mid); the
    // fire glow itself is a card behind the fissure (world.ts)
    sky: { c: ["#3d3a68", "#2f366a", "#22305e", "#15244a", "#0d1b3d"], e: [0, 4, 10, 22, 45] },
    water: { near: "#1d2652", mid: "#182248", far: "#4a2c4a", crest: "#ff9a52", trough: "#0b1230", glint: "#ffc47a", shade: [0.4, 0.42, 0.68] },
    cloud: { lit: "#d07a52", mid: "#5e4862", shade: "#262a52" },
    // shaded faces turned to the lens keep their own colour (a hull stays red, a wall blue) instead of all going violet
    bounce: [0.24, 0.15, 0.1],
    sat: 1.05,
  },
  overcast: {
    // a pale grey dome, a touch bluer overhead; grey glacial water; flat grey-white clouds
    sky: { c: ["#bcc3cc", "#a6b0bc", "#8e99a8", "#76828f", "#66707e"], e: [0, 3, 8, 16, 40] },
    water: { near: "#7d8f9c", mid: "#6b7d8b", far: "#93a1ad", crest: "#e8eef2", trough: "#56687a", glint: "#f2f5f8", shade: [0.7, 0.74, 0.84] },
    cloud: { lit: "#eef0f3", mid: "#d5dae0", shade: "#b6bec9" },
    bounce: [0, 0, 0],
    sat: 0.9,
  },
  cabin: {
    // the day outside the glass; a warm bounce off the seats on shaded faces turned to the lens
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.06, 0.04, 0.02],
    sat: 1.0,
  },
  evening: {
    // indoors: the sky only shows through the window as its painted view; a warm bounce off the floor and the bed on
    // shaded faces turned to the lens, so the shade stays cool but never dead
    sky: { c: ["#3e4f86", "#33447a", "#28386c", "#1f2d5e", "#1d2a5a"], e: [0, 4, 10, 22, 45] },
    water: { near: "#1a3060", mid: "#152852", far: "#22386a", crest: "#5d78b8", trough: "#0b1736", glint: "#c8d8ff", shade: [0.4, 0.46, 0.7] },
    cloud: { lit: "#566ea6", mid: "#3a4e84", shade: "#22305e" },
    bounce: [0.07, 0.04, 0.02],
    sat: 1.05,
  },
  clearday: {
    // the haze-blue horizon (= the fog) climbing to a clean blue overhead; the day's water and clouds
    sky: { c: ["#9fb4d4", "#8daed9", "#6d9cdb", "#5289d5", "#3a74c8"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.02, 0.015, 0.0],
    sat: 1.04,
  },
  warmday: {
    // a haze-blue horizon (= the fog), a clean blue from ~10 deg up; cream clouds, lavender undersides
    sky: { c: ["#a0b3d2", "#8eaad7", "#749eda", "#5a8bd5", "#3f78c8"], e: [0, 3, 9, 18, 42] },
    water: { near: "#2a7fa8", mid: "#22689a", far: "#7a94b0", crest: "#bfe2ee", trough: "#164a78", glint: "#fff1d6", shade: [0.48, 0.52, 0.72] },
    cloud: { lit: "#fff4e2", mid: "#ecdcd0", shade: "#b6b4d6" },
    bounce: [0.02, 0.012, 0.0],
    sat: 1.0,
  },
  mist: {
    // the mist is the sky: the fog's blue-grey at the horizon, a touch lighter overhead
    sky: { c: ["#a3afc2", "#a6b2c5", "#aab5c8", "#adb8ca", "#b0bbcc"], e: [0, 6, 15, 30, 60] },
    water: { near: "#7d8f9c", mid: "#6b7d8b", far: "#93a1ad", crest: "#e8eef2", trough: "#56687a", glint: "#f2f5f8", shade: [0.7, 0.74, 0.84] },
    cloud: { lit: "#dde2ea", mid: "#c8cfda", shade: "#b0b9c8" },
    bounce: [0, 0, 0],
    sat: 0.95,
  },
  fortid: {
    // 1930: a haze-blue horizon (= the fog) to a soft blue overhead (the sepia grade warms it); cream clouds; the
    // stream's and the sea's water a little grey
    sky: { c: ["#a7b5c8", "#97acc9", "#7e9bc6", "#6a8cc0", "#5579b4"], e: [0, 3, 9, 18, 42] },
    water: { near: "#3f7f9a", mid: "#36698a", far: "#8aa0b4", crest: "#d4e6ee", trough: "#24506e", glint: "#fff1d6", shade: [0.5, 0.54, 0.7] },
    cloud: { lit: "#fff6e8", mid: "#ebe2d6", shade: "#bdb8cc" },
    bounce: [0.02, 0.012, 0.0],
    sat: 1.0,
  },
  aurora: {
    // a dark night sky with a teal-navy horizon (= the fog); dark water with green glints; dim teal clouds
    sky: { c: ["#173a4c", "#13304a", "#0f2645", "#0b1c3c", "#081530"], e: [0, 4, 10, 22, 45] },
    water: { near: "#0f2238", mid: "#0c1c32", far: "#14304a", crest: "#4fb89a", trough: "#071226", glint: "#a8ffd8", shade: [0.36, 0.5, 0.6] },
    cloud: { lit: "#3f7a78", mid: "#24485e", shade: "#14263e" },
    bounce: [0, 0.02, 0.02],
    sat: 1.0,
  },
  gotuljos: {
    // the pilot's night sky, water and clouds; a warm bounce off the lamp-lit street on shaded faces turned to the lens
    sky: { c: ["#2a3f73", "#23376a", "#1b2d5a", "#132349", "#0d1b3d"], e: [0, 4, 10, 22, 45] },
    water: { near: "#1a3060", mid: "#152852", far: "#22386a", crest: "#5d78b8", trough: "#0b1736", glint: "#ffd890", shade: [0.4, 0.46, 0.7] },
    cloud: { lit: "#566ea6", mid: "#3a4e84", shade: "#22305e" },
    bounce: [0.08, 0.05, 0.02],
    sat: 1.05,
  },
  rokkur: {
    // dusk: a peach horizon (= the fog) through a warm grey and a slate blue to the night's deep blue overhead
    sky: { c: ["#dba27c", "#b9a493", "#7f94b4", "#4c68a2", "#2b4178"], e: [0, 3, 9, 20, 45] },
    water: { near: "#2c4a6e", mid: "#263f62", far: "#c99a80", crest: "#e8c2a4", trough: "#16294a", glint: "#ffe0c0", shade: [0.44, 0.48, 0.66] },
    cloud: { lit: "#ffd6b4", mid: "#c8a2a0", shade: "#6c7aa0" },
    bounce: [0.03, 0.02, 0.01],
    sat: 0.9,
  },
  underwater: {
    // the water: level with the lens and well above it the deep blue (= the fog, so a fogged-out surface or sand meets
    // it without a seam), brightening only high up toward the sunlit surface overhead
    sky: { c: ["#0f4878", "#114c7c", "#1a6a96", "#3a9cbe", "#7fd2e6"], e: [0, 20, 45, 65, 85] },
    water: { near: "#0f4878", mid: "#0c3c66", far: "#0a3058", crest: "#bff4ff", trough: "#062440", glint: "#e8ffff", shade: [0.3, 0.5, 0.7] },
    cloud: { lit: "#8fe0ee", mid: "#4cb4cc", shade: "#16608e" },
    bounce: [0, 0.02, 0.03],
    sat: 1.0,
  },
  salur: {
    // indoors under the rock: no sky shows; a warm bounce off the floor on shaded faces turned to the lens
    sky: { c: ["#4a423c", "#443c36", "#3e3631", "#38312c", "#332c28"], e: [0, 4, 10, 22, 45] },
    water: { near: "#2f6fae", mid: "#2a5f96", far: "#3a5a7a", crest: "#bfe2ee", trough: "#1e4a70", glint: "#fff1d6", shade: [0.5, 0.5, 0.55] },
    cloud: { lit: "#8a7a6a", mid: "#6a5e52", shade: "#4a423c" },
    bounce: [0.06, 0.04, 0.02],
    sat: 1.0,
  },
};
