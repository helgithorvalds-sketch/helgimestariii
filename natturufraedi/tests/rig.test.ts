// The light rig every chapter's World lights through (shared/look/rig.ts; moved from Kafli 1's world.ts on its first
// reuse, Task 2.1): the key frozen per shot relative to the camera's heading, a preset onto the hemisphere and the sun,
// and the sun aimed at the focus with its shadow camera and bias.
import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { shotSun, lightRig, aimSun } from "../src/shared/look/rig";
import { LIGHTS } from "../src/shared/look/lights";

const look = (dir: [number, number]) => () => ({ pos: [0, 2, 0] as const, look: [dir[0], 2, dir[1]] as const });

describe("light rig", () => {
  it("shotSun: az 0 is straight ahead (backlight), +90 screen right, 180 behind the camera; el raises it", () => {
    const close = (v: THREE.Vector3, x: number, y: number, z: number) => { expect(v.x).toBeCloseTo(x, 9); expect(v.y).toBeCloseTo(y, 9); expect(v.z).toBeCloseTo(z, 9); };
    close(shotSun(look([0, -1]), 0, 30, 0, 0), 0, 0, -1);
    close(shotSun(look([0, -1]), 0, 30, 90, 0), 1, 0, 0); // looking -z, screen right is +x
    close(shotSun(look([0, -1]), 0, 30, 180, 0), 0, 0, 1);
    close(shotSun(look([1, 0]), 0, 30, 0, 90), 0, 1, 0);
    const v = shotSun(look([0, -1]), 0, 30, 0, 30);
    expect(v.y).toBeCloseTo(0.5, 9);
    expect(v.length()).toBeCloseTo(1, 12);
  });
  it("shotSun freezes the key on the camera's mean heading over the shot (every third frame of [a, b))", () => {
    const pan = (f: number) => ({ pos: [0, 0, 0] as const, look: [f < 15 ? 1 : 0, 0, f < 15 ? 0 : -1] as const });
    const v = shotSun(pan, 0, 30, 0, 0); // frames 0..12 look +x, 15..27 look -z: the mean heading is halfway
    expect(v.x).toBeCloseTo(Math.SQRT1_2, 9);
    expect(v.z).toBeCloseTo(-Math.SQRT1_2, 9);
  });
  it("lightRig puts a preset's colours and intensities on the hemisphere and the sun", () => {
    const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), L = LIGHTS.golden;
    lightRig(L, hemi, sun);
    expect(hemi.color.getHexString()).toBe(new THREE.Color(L.sky).getHexString());
    expect(hemi.groundColor.getHexString()).toBe(new THREE.Color(L.ground).getHexString());
    expect(hemi.intensity).toBe(L.hemiI);
    expect(sun.color.getHexString()).toBe(new THREE.Color(L.sunCol).getHexString());
    expect(sun.intensity).toBe(L.sunI);
  });
  it("aimSun puts the sun 900 m out along its direction, its shadow camera R m around the focus, and the bias", () => {
    const sun = new THREE.DirectionalLight(), L = LIGHTS.day, focus = new THREE.Vector3(10, 0, -5), dir = new THREE.Vector3(0, 0.6, 0.8);
    aimSun(sun, L, focus, dir, 24);
    expect(sun.position.toArray()).toEqual([10, 540, 715]);
    expect(sun.target.position.toArray()).toEqual([10, 0, -5]);
    const c = sun.shadow.camera;
    expect([c.left, c.right, c.top, c.bottom, c.near, c.far]).toEqual([-24, 24, 24, -24, 400, 1500]);
    expect(sun.shadow.bias).toBe(L.bias);
    expect(sun.shadow.normalBias).toBe(L.normalBias * (24 / 12));
  });
});
