import * as THREE from "three";

/**
 * Night look for the city model, applied once when it loads.
 *
 * Some surfaces come out of Blender wrong for a browser: procedural shaders (grass, asphalt)
 * export as plain white or as metal that mirrors the sky, a few faces have no material at all
 * (three.js then draws them white), and simplifying the rose trees broke their leaf textures.
 * These overrides give the block its look: dark glossy ground and roads, warm amber and cool
 * cyan windows, a cyan rim around the base, green planting with pink blossom.
 */

/**
 * Emission strengths in the model are tuned for Blender (10 on window panes, up to 118 on the
 * base's rim light). Capped low so windows keep their colour instead of burning to white.
 */
export const EMISSIVE_CAP = 2;

type Look = {
  color?: string;
  roughness?: number;
  metalness?: number;
  keepMap?: boolean;
  opaque?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
};

const GROUND: Look = { color: "#04060a", roughness: 0.55, metalness: 0.2 };
const ASPHALT: Look = { color: "#080b10", roughness: 0.32, metalness: 0.35 };
const LEAF: Look = { color: "#3f9a3c", roughness: 0.8, metalness: 0, opaque: true, emissive: "#1d5a1f", emissiveIntensity: 0.25 };
const LEAF_DARK: Look = { color: "#2f8034", roughness: 0.8, metalness: 0, opaque: true, emissive: "#164a19", emissiveIntensity: 0.25 };
const BLOSSOM: Look = { color: "#e874b4", roughness: 0.8, metalness: 0, opaque: true, emissive: "#ff5fae", emissiveIntensity: 0.12 };
const BARK: Look = { color: "#3b2c20", roughness: 1, metalness: 0, keepMap: true };
/** Lit window panes: warm amber, with cool cyan on some blocks. */
const AMBER = { emissive: "#ffa83a", emissiveIntensity: 2.2 };
const CYAN = { emissive: "#47c4ff", emissiveIntensity: 2.2 };

const LOOKS: Record<string, Look> = {
  // ground: the base slab, the plane the block stands on, loose soil and paving
  "": GROUND, // faces with no material
  "Material.003": GROUND,
  "Procedural Grass": GROUND,
  "Soil Dust": GROUND,
  "Concrete.004": { color: "#10141a", roughness: 0.7, metalness: 0.1 },
  // the light strip around the base's top edge
  "Material.004": { emissive: "#19b8ff", emissiveIntensity: 4 },
  // roads
  Street: ASPHALT,
  Sidewalk: { color: "#0f1319", roughness: 0.5, metalness: 0.2 },
  WhiteStirpes: { color: "#8b95a1", roughness: 0.6, metalness: 0 },
  // windows
  "proxy_mat_general_reflective.001Emmision": AMBER,
  "proxy_mat_general_reflective.001Emmision.002": AMBER,
  "proxy_mat_general_reflective.001Emmision.001": CYAN,
  proxy_mat_general_reflective: CYAN,
  // street lamps
  light: { emissive: "#ffc27a", emissiveIntensity: 2 },
  // planting
  "Color automen": LEAF, // round tree canopies (an autumn-colour shader in Blender)
  "Leaf Rose": LEAF_DARK,
  "Flower Rose": BLOSSOM,
  "Bark Rose": BARK,
  "Climbing_Roses_Plant_Leaf.jpeg": LEAF_DARK,
  "Climbing_Roses_Cube_Column_Yellow.jpg": BLOSSOM,
  "Climbing_Roses_Plant_Trunk.jpeg": BARK,
};

/**
 * Each tower is one node in the model (facade, window frames and lit panes as separate
 * materials). These give every building its own colour: facade tint (multiplies the stucco
 * texture), window glow, and the frames' glass. Node names lose their dots in three.js.
 */
type Tower = { facade: string; glow: string; intensity: number };
const TOWERS: Record<string, Tower> = {
  Plane009: { facade: "#b98a5e", glow: "#ffa53a", intensity: 2.3 }, // About: tall warm tower
  Plane008: { facade: "#2f62c4", glow: "#4fd0ff", intensity: 2.4 }, // Experience: blue
  Plane011: { facade: "#2f9a4c", glow: "#a8e85a", intensity: 1.6 }, // Skills: green
  Plane007: { facade: "#d79b2e", glow: "#ffc04a", intensity: 2.2 }, // Work: gold
  Plane010: { facade: "#2a58c8", glow: "#56d4ff", intensity: 2.4 }, // right tower: blue
  Plane001: { facade: "#596273", glow: "#ffb04a", intensity: 2.0 },
  Plane002: { facade: "#5a6575", glow: "#ffc061", intensity: 2.0 },
  Plane003: { facade: "#2e7d43", glow: "#ffcf5a", intensity: 2.0 },
  Plane004: { facade: "#3a4c7a", glow: "#55ccff", intensity: 2.0 },
  Plane005: { facade: "#6a5a44", glow: "#ffad40", intensity: 2.0 },
  Plane006: { facade: "#4d5866", glow: "#ffb84d", intensity: 2.0 },
};
const isWindow = (name: string) => name.includes("Emmision");
const isFrame = (name: string) => name === "proxy_mat_general_reflective";

function towerMaterial(m: THREE.Material, t: Tower) {
  const std = m as THREE.MeshStandardMaterial;
  if (!std.isMeshStandardMaterial) return m;
  if (isWindow(m.name)) {
    const c = std.clone();
    c.emissive.set(t.glow);
    c.emissiveIntensity = t.intensity;
    return c;
  }
  if (isFrame(m.name)) {
    // window glass between the lit panes: faintly lit in the tower's glow colour
    const c = std.clone();
    c.emissive.set(t.glow);
    c.emissiveIntensity = 0.35;
    return c;
  }
  // facade: keep its texture, tint it
  const c = std.clone();
  c.color.set(t.facade);
  c.roughness = Math.min(c.roughness, 0.6);
  return c;
}

const done = new WeakSet<THREE.Material>();

function restyleMaterial(m: THREE.Material) {
  if (done.has(m)) return;
  done.add(m);
  const std = m as THREE.MeshStandardMaterial;
  if (!std.isMeshStandardMaterial) return;
  if (std.emissiveIntensity > EMISSIVE_CAP) std.emissiveIntensity = EMISSIVE_CAP;

  const look = LOOKS[m.name];
  if (!look) return;
  if (look.color) std.color.set(look.color);
  if (look.roughness !== undefined) std.roughness = look.roughness;
  if (look.metalness !== undefined) std.metalness = look.metalness;
  if (look.emissive) std.emissive.set(look.emissive);
  if (look.emissiveIntensity !== undefined) std.emissiveIntensity = look.emissiveIntensity;
  if (look.color && !look.keepMap) {
    std.map = null;
    std.metalnessMap = null;
    std.roughnessMap = null;
  }
  if (look.opaque) {
    // simplified leaf cards no longer line up with their alpha texture
    std.alphaMap = null;
    std.transparent = false;
    std.opacity = 1;
    std.alphaTest = 0;
    std.depthWrite = true;
    std.side = THREE.DoubleSide;
  }
  std.needsUpdate = true;
}

/** Applies the night look to every material under `root` (materials are shared, so once each). */
export function restyleCity(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) restyleMaterial(m);
  });
  // then per tower: a multi-material node loads as a group of meshes, or as one mesh
  root.traverse((o) => {
    const t = TOWERS[o.name.replace(/\./g, "")];
    if (!t || o.userData.towerStyled) return;
    o.userData.towerStyled = true;
    const cache = new Map<THREE.Material, THREE.Material>();
    o.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material)) return;
      let next = cache.get(mesh.material);
      if (!next) {
        next = towerMaterial(mesh.material, t);
        cache.set(mesh.material, next);
      }
      mesh.material = next;
    });
  });
}
