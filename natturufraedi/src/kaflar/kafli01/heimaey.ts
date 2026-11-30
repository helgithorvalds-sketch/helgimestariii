// Heimaey today, importable (Task 7.1: Kafli 7's puffling rescue is set on the pilot's island): the explicit API a later
// chapter builds the island from, instead of copying it. It re-exports the pilot's own geography (geo.ts) and builders
// (build.ts, deck.ts) unchanged, and buildHeimaeyToday() puts today's island together from them: the sea, the island
// with its streets and quay, the town of bárujárnshús with Landakirkja, the harbour's two breakwaters and beacons,
// Heimaklettur and Helgafell, today's green-and-red Eldfell and the mossy new land of the 1973 lava. Kafli 1's own World
// builds both eras its own way (world.ts) and never calls it, so nothing here can move a pilot pixel. A chapter adds
// its own options (lights, props, sub-sets) on top, in its own folder.
import * as THREE from "three";
import { LAVA_STOP } from "./geo";
import { buildSea, buildIsland, buildTown, buildHarbour, buildMountains, buildEldfellToday, LavaLobe, lavaTodayMat } from "./build";

// ---- the geography (metres; x east, z south, y up; sea level y = 0) ----
export {
  LAND_Y, QUAY, HARBOUR_MOUTH, ELDFELL, ELDFELL_R, ELDFELL_H, HELGAFELL, HEIMAKLETTUR, MOLE_W, MOLE_E, MOLE_CREST, onMole,
  LAVA_STOP, lavaLobe, boatsAt, N_BOATS, STREETS_X, STREETS_Z, type BoatPose, type V3,
} from "./geo";
export { COAST, coastDist, groundAt, townPlan, lavaTopAt } from "./build";
// ---- the builders (each adds its meshes to the root it is given) ----
export { buildSea, buildIsland, buildTown, buildHarbour, buildMountains, buildEldfellToday, LavaLobe, lavaTodayMat } from "./build";
export { boatMatrix } from "./deck";

/** today's Heimaey as one `group` (the town merged per material, its lit windows' mesh among them, the streets, the
 *  quay, the harbour and the mountains), with the parts a chapter poses by name: `sea` (the unlit sea plane: its colour
 *  is the chapter's, per light), `ground` (the island's vertex-coloured grass), `eldfell` and `newLand` (the 1973 lava
 *  lobe where it stopped, mossy today). The ash that can lie on the town's roofs (Kafli 1's eruption) is left out. */
export const buildHeimaeyToday = () => {
  const group = new THREE.Group();
  const sea = buildSea(group), ground = buildIsland(group);
  buildTown(group, new THREE.Group());
  buildHarbour(group);
  buildMountains(group);
  const eldfell = buildEldfellToday(group);
  const lobe = new LavaLobe(group);
  lobe.set(LAVA_STOP); lobe.mesh.material = lavaTodayMat();
  return { group, sea, ground, eldfell, newLand: lobe.mesh };
};
