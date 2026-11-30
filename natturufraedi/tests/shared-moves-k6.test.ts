// Task 6.1's shared move (on first reuse, never copied): the magician's sparkle, from Kafli 4's fx.ts to
// shared/look/fx.ts (Kafli 6's glint off the pump's crystal crust). Kafli 4 re-exports the very same function, so its
// pixels cannot change (and its kitchen stills are cmp-identical).
import { describe, it, expect } from "vitest";
import * as shared from "../src/shared/look/fx";
import * as k04 from "../src/kaflar/kafli04/fx";

describe("fxSparkle moved to shared/look/fx.ts", () => {
  it("Kafli 4's fxSparkle is the shared one (a re-export, not a copy)", () => {
    expect(typeof shared.fxSparkle).toBe("function");
    expect(k04.fxSparkle).toBe(shared.fxSparkle);
  });
});
