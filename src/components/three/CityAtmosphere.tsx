"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { withBasePath } from "@/lib/sitePath";
import { OVERVIEW, zones, type Zone, type ZoneId } from "./zones";

/**
 * Atmosphere around the city: deep blue space with nebula and a planet, a glow under the
 * floating base, wet reflective ground, particles and bloom.
 *
 * Reflections: "Rogland Clear Night" by Poly Haven (CC0). The 1k HDR is not shown; it only
 * gives the glossy ground, roads and roofs something to catch.
 */
export const FOG = "#0a1630";
const ICE = new THREE.Color("#7fd8ff");

/* ------------------------------------------------------------------ */
/*  Space: star panorama, blue nebula and a planet, all on one dome     */
/* ------------------------------------------------------------------ */

/** Turns the star panorama so its Milky Way band crosses the sky behind the city. */
const STAR_ROTATION = new THREE.Euler(0.35, 1.45, 0.2);
/** Where things sit in the overview, in screen units (-1..1 from the centre). */
const PLANET_AT = [-0.66, 0.66] as const;
const PLANET_RADIUS = THREE.MathUtils.degToRad(5.5);
const NEBULA_AT = [0.15, 0.25] as const;

/** World direction through a point on the overview camera's screen. */
function overviewDir(sx: number, sy: number) {
  const cam = new THREE.PerspectiveCamera(OVERVIEW.fov, 16 / 9, 1, 10);
  cam.position.set(...OVERVIEW.p);
  cam.lookAt(...OVERVIEW.t);
  cam.updateMatrixWorld();
  return new THREE.Vector3(sx, sy, 0.5).unproject(cam).sub(cam.position).normalize();
}

const skyShader = {
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = position;
      // centred on whichever camera draws it, on the far plane, behind everything
      vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
      gl_Position = p.xyww;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D uStars;
    uniform float uStarMix;
    uniform mat3 uStarRot;
    uniform vec3 uPlanet;
    uniform float uPlanetR;
    uniform vec3 uLight;
    uniform vec3 uNebula;
    uniform vec3 uDeep;
    uniform vec3 uBlue;
    uniform vec3 uCyan;
    uniform vec3 uViolet;
    varying vec3 vDir;

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }
    float noise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
    }
    float fbm(vec3 p) {
      float s = 0.0;
      float a = 0.5;
      for (int i = 0; i < 5; i++) {
        s += a * noise(p);
        p = p * 2.03 + vec3(1.7, 9.2, 3.1);
        a *= 0.5;
      }
      return s;
    }

    void main() {
      vec3 d = normalize(vDir);

      // deep navy, lifted toward the glow behind the city
      float toward = max(dot(d, uNebula), 0.0);
      vec3 col = uDeep * (0.22 + 0.78 * pow(toward, 1.5));
      col += uBlue * 0.08 * pow(toward, 5.0);

      // nebula: soft blue clouds with brighter cyan wisps and a little violet
      float n = fbm(d * 2.4);
      float w = fbm(d * 5.5 + vec3(n * 2.0));
      float cloud = smoothstep(0.45, 0.85, n) * (0.3 + 0.7 * pow(toward, 2.0));
      col += uBlue * cloud * 0.09;
      col += uCyan * smoothstep(0.6, 0.9, w) * cloud * 0.05;
      col += uViolet * smoothstep(0.55, 0.8, fbm(d * 3.1 + 4.0)) * 0.025 * (1.0 - toward);

      // stars from the panorama, with its own faint dust
      vec3 sd = uStarRot * d;
      vec2 uv = vec2(atan(sd.z, sd.x) * 0.15915494 + 0.5, asin(clamp(sd.y, -1.0, 1.0)) * 0.31830989 + 0.5);
      vec3 stars = texture2D(uStars, uv).rgb;
      col += stars * uStarMix * 0.9;

      // planet: night side, a lit limb toward the light and a thin blue atmosphere
      float ang = acos(clamp(dot(d, uPlanet), -1.0, 1.0));
      float px = fwidth(ang) * 1.5;
      vec3 right = normalize(cross(uPlanet, vec3(0.0, 1.0, 0.0)));
      vec3 up = cross(right, uPlanet);
      vec2 q = vec2(dot(d, right), dot(d, up)) / sin(uPlanetR);
      float r2 = dot(q, q);
      float disk = 1.0 - smoothstep(uPlanetR - px, uPlanetR + px, ang);
      vec3 nrm = vec3(q, sqrt(max(1.0 - r2, 0.0)));
      vec3 L = normalize(uLight);
      float lit = max(dot(nrm, L), 0.0);
      float bands = fbm(vec3(q * 3.0, 1.3)) * 0.6 + fbm(vec3(q.x * 1.5, q.y * 9.0, 4.0)) * 0.4;
      vec3 surface = mix(vec3(0.004, 0.012, 0.035), vec3(0.02, 0.06, 0.16), bands);
      surface += uBlue * pow(lit, 1.6) * (0.08 + 0.2 * bands);
      float rim = pow(clamp(1.0 - nrm.z, 0.0, 1.0), 4.0);
      surface += uCyan * rim * (0.03 + 0.9 * smoothstep(0.0, 0.8, dot(normalize(q + 1e-4), L.xy)));
      // stars don't show through the planet
      col = mix(col, surface, disk);

      // atmosphere glow outside the disk, strongest on the lit side
      float out_ = max(ang - uPlanetR, 0.0) / uPlanetR;
      float side = 0.1 + 0.9 * smoothstep(-0.2, 0.8, dot(normalize(q + 1e-4), L.xy));
      col += (uCyan * 0.5 * exp(-out_ * 14.0) + uBlue * 0.05 * exp(-out_ * 2.5)) * side * (1.0 - disk);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

/** The canvas camera enables this layer; the mirror's camera does not. */
export const SKY_LAYER = 1;

function blackTexture() {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
}

/**
 * Deep blue space around the city: nebula and a planet drawn in a shader, over the star field
 * of "Artificial planet close" (graded from the HDR into a WebP, 8k on desktop, 4k on phones),
 * which fades in once it loads. The dome follows the camera, so it reads as infinitely far.
 */
export function Backdrop({ compact }: { compact: boolean }) {
  const get = useThree((s) => s.get);
  const ref = useRef<THREE.Mesh>(null);
  const fade = useRef(1);

  const material = useMemo(() => {
    const planet = overviewDir(...PLANET_AT);
    // light from the city's side of the sky: the planet's lit limb faces the block
    const light = new THREE.Vector3(0.75, -0.25, 0.45);
    return new THREE.ShaderMaterial({
      ...skyShader,
      uniforms: {
        uStars: { value: blackTexture() },
        uStarMix: { value: 0 },
        uStarRot: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(STAR_ROTATION)) },
        uPlanet: { value: planet },
        uPlanetR: { value: PLANET_RADIUS },
        uLight: { value: light },
        uNebula: { value: overviewDir(...NEBULA_AT) },
        uDeep: { value: new THREE.Color("#0b1d44") },
        uBlue: { value: new THREE.Color("#2a6fd6") },
        uCyan: { value: new THREE.Color("#4fd8ff") },
        uViolet: { value: new THREE.Color("#5a3fb0") },
      },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
  }, []);

  useEffect(() => {
    const { scene, invalidate } = get();
    let alive = true;
    let env: THREE.DataTexture | null = null;
    let stars: THREE.Texture | null = null;
    scene.background = null;
    scene.environmentIntensity = 0.4;
    new THREE.TextureLoader().load(withBasePath(compact ? "/env/space-4k.webp" : "/env/space-8k.webp"), (t) => {
      if (!alive) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      stars = t;
      material.uniforms.uStars.value = t;
      fade.current = 0;
      invalidate();
    });
    new HDRLoader().load(withBasePath("/env/rogland_clear_night_1k.hdr"), (t) => {
      if (!alive) return t.dispose();
      t.mapping = THREE.EquirectangularReflectionMapping;
      env = t;
      scene.environment = t;
      invalidate();
    });
    return () => {
      alive = false;
      if (scene.environment === env) scene.environment = null;
      if (material.uniforms.uStars.value === stars) material.uniforms.uStars.value = blackTexture();
      stars?.dispose();
      env?.dispose();
    };
  }, [get, compact, material]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ invalidate }, dt) => {
    const u = (ref.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (!u || fade.current >= 1) return;
    const f = (fade.current = Math.min(1, fade.current + dt / 1.2));
    u.uStarMix.value = f * f * (3 - 2 * f);
    invalidate();
  });

  return (
    // layer 1: seen by the main camera, left out of the wet ground's mirror pass
    <mesh ref={ref} material={material} renderOrder={-10} frustumCulled={false} layers={SKY_LAYER}>
      <sphereGeometry args={[100, 64, 32]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Base glow: light spilling off the floating slab into space          */
/* ------------------------------------------------------------------ */

const baseGlowShader = {
  vertexShader: /* glsl */ `
    varying vec2 vP;
    void main() {
      vP = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uHalf;
    uniform float uReach;
    varying vec2 vP;
    void main() {
      // distance outside the slab's square outline (rounded corners)
      vec2 q = abs(vP) - vec2(uHalf - 4.0);
      float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 4.0;
      float near = exp(-max(d, 0.0) / (uReach * 0.16));
      float far = exp(-max(d, 0.0) / (uReach * 0.5));
      float g = near * 0.9 + far * 0.25;
      // gone well before the plane's own edge
      g *= 1.0 - smoothstep(uReach * 0.6, uReach * 1.6, d);
      // the slab hides the middle anyway; keep it from lighting fog from below
      g *= smoothstep(-30.0, 0.0, d) * 0.85 + 0.15;
      gl_FragColor = vec4(uColor * g, 1.0);
    }
  `,
};

/**
 * The block floats in space: a cyan glow spreads beneath it from the lit rim, and a bright
 * line traces the slab's lower edge (the model lights the upper one) so it reads as a thick, lit plinth.
 */
export function BaseGlow({ center, half, bottom }: { center: [number, number]; half: number; bottom: number }) {
  const glow = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      ...baseGlowShader,
      uniforms: {
        uColor: { value: new THREE.Color("#1b9dff").multiplyScalar(0.55) },
        uHalf: { value: half },
        uReach: { value: half * 0.9 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const size = half * 2 + half * 3.5;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(center[0], bottom - 10, center[1]);
    return mesh;
  }, [center, half, bottom]);

  const edges = useMemo(() => {
    const [cx, cz] = center;
    const ring = (y: number) => [
      [cx - half, y, cz - half],
      [cx + half, y, cz - half],
      [cx + half, y, cz + half],
      [cx - half, y, cz + half],
      [cx - half, y, cz - half],
    ];
    const lines = [ring(bottom)].map((pts) => {
      const g = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...(p as [number, number, number]))));
      return new THREE.Line(g, new THREE.LineBasicMaterial({ color: new THREE.Color(0.35, 1.6, 2.6), toneMapped: false, fog: false }));
    });
    return lines;
  }, [center, half, bottom]);

  useEffect(
    () => () => {
      glow.geometry.dispose();
      (glow.material as THREE.Material).dispose();
      for (const l of edges) {
        l.geometry.dispose();
        (l.material as THREE.Material).dispose();
      }
    },
    [glow, edges],
  );

  return (
    <>
      <primitive object={glow} renderOrder={0} />
      {edges.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </>
  );
}

/**
 * Wet, glossy ground: a planar mirror just above the roads, blended additively so dark
 * ground stays dark and only lit windows, lamps and the rim show up in it.
 */
const wetShader = {
  name: "WetGroundShader",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec2 vPlane;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vPlane = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform vec2 uHalf;
    varying vec4 vUv;
    varying vec2 vPlane;
    void main() {
      vec3 refl = texture2DProj(tDiffuse, vUv).rgb;
      // keep only bright things, so walls don't wash the ground out
      refl *= smoothstep(0.08, 0.6, max(refl.r, max(refl.g, refl.b)));
      vec2 edge = smoothstep(vec2(0.0), vec2(6.0), uHalf - abs(vPlane));
      gl_FragColor = vec4(refl * color * edge.x * edge.y, 1.0);
    }
  `,
};

export function WetGround({ x0, x1, z0, z1, y, strength }: { x0: number; x1: number; z0: number; z1: number; y: number; strength: number }) {
  const mirror = useMemo(() => {
    const w = x1 - x0;
    const d = z1 - z0;
    const shader = { ...wetShader, uniforms: { ...wetShader.uniforms, uHalf: { value: new THREE.Vector2(w / 2, d / 2) } } };
    const r = new Reflector(new THREE.PlaneGeometry(w, d), {
      textureWidth: 1024,
      textureHeight: 1024,
      clipBias: 0.003,
      color: new THREE.Color(strength, strength, strength * 1.1),
      shader,
      multisample: 0,
    });
    r.rotation.x = -Math.PI / 2;
    r.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    const m = r.material as THREE.ShaderMaterial;
    m.transparent = true;
    m.blending = THREE.AdditiveBlending;
    m.depthWrite = false;
    return r;
  }, [x0, x1, z0, z1, y, strength]);
  useEffect(() => () => mirror.dispose(), [mirror]);
  return <primitive object={mirror} renderOrder={1} />;
}

/* ------------------------------------------------------------------ */
/*  Particles: positions move in the vertex shader, so the CPU only     */
/*  updates one time uniform per frame.                                 */
/* ------------------------------------------------------------------ */

/** Small seeded generator, so the particle layout is the same on every render. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const softPoint = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, r);
    gl_FragColor = vec4(uColor, a * a * vAlpha);
  }
`;

function pointsMaterial(uniforms: Record<string, THREE.IUniform>, vertexShader: string) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: softPoint,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function pointsGeometry(pos: Float32Array, rnd: Float32Array, bounds: THREE.Sphere) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(rnd, 3));
  geometry.boundingSphere = bounds;
  return geometry;
}

const MOTE_R = 340;
const MOTE_H = 240;

function makeMotes(count: number) {
  const rand = rng(7);
  const pos = new Float32Array(count * 3);
  const rnd = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * MOTE_R;
    pos.set([12 + Math.cos(a) * r, rand() * MOTE_H, 24 + Math.sin(a) * r], i * 3);
    rnd.set([rand(), rand(), rand()], i * 3);
  }
  const geometry = pointsGeometry(pos, rnd, new THREE.Sphere(new THREE.Vector3(12, MOTE_H / 2, 24), MOTE_R + MOTE_H));
  const material = pointsMaterial(
    {
      uTime: { value: 0 },
      uHeight: { value: MOTE_H },
      uScale: { value: 1 },
      uColor: { value: ICE.clone().multiplyScalar(1.1) },
    },
    /* glsl */ `
      uniform float uTime;
      uniform float uHeight;
      uniform float uScale;
      attribute vec3 aRand;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        float ph = aRand.y * 6.2831;
        p.y = mod(p.y - uTime * (1.5 + aRand.x * 3.5), uHeight);
        p.x += sin(uTime * 0.21 + ph) * 7.0;
        p.z += cos(uTime * 0.17 + ph * 1.3) * 7.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float d = -mv.z;
        gl_PointSize = uScale * (0.8 + aRand.z * 2.2) * (320.0 / d);
        float twinkle = 0.6 + 0.4 * sin(uTime * (1.0 + aRand.x * 2.0) + ph);
        vAlpha = smoothstep(0.0, 25.0, p.y) * smoothstep(uHeight, uHeight - 50.0, p.y)
               * smoothstep(1000.0, 260.0, d) * smoothstep(8.0, 40.0, d)
               * (0.25 + 0.6 * aRand.z) * twinkle;
      }
    `,
  );
  return { geometry, material };
}

/** Ice motes drifting down through the whole scene. */
export function Motes({ count, animate }: { count: number; animate: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => makeMotes(count), [count]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ viewport }, dt) => {
    const u = (ref.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (!u) return;
    u.uScale.value = viewport.dpr;
    if (animate) u.uTime.value += Math.min(dt, 0.1);
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />;
}

function makeSparks(zone: Zone) {
  const rand = rng(31 + Number(zone.index) * 101);
  const [x0, x1, z0, z1] = zone.box;
  const top = zone.board.p[1] + zone.board.h / 2 + 6;
  const w = x1 - x0;
  const d = z1 - z0;
  const per = 2 * (w + d);
  const count = Math.round(per * 2.6);
  const pos = new Float32Array(count * 3);
  const rnd = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // a point on the footprint's perimeter, pushed a little outside the walls
    let s = rand() * per;
    const out = 1.5 + rand() * 4;
    let x: number;
    let z: number;
    if (s < w) [x, z] = [x0 + s, z0 - out];
    else if ((s -= w) < d) [x, z] = [x1 + out, z0 + s];
    else if ((s -= d) < w) [x, z] = [x1 - s, z1 + out];
    else[x, z] = [x0 - out, z1 - (s - w)];
    pos.set([x, rand() * top, z], i * 3);
    rnd.set([rand(), rand(), rand()], i * 3);
  }
  const geometry = pointsGeometry(
    pos,
    rnd,
    new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, top / 2, (z0 + z1) / 2), Math.hypot(w, d, top)),
  );
  const material = pointsMaterial(
    {
      uTime: { value: rand() * 100 },
      uTop: { value: top },
      uLevel: { value: IDLE_LEVEL },
      uScale: { value: 1 },
      uColor: { value: ICE.clone().multiplyScalar(1.4) },
    },
    /* glsl */ `
      uniform float uTime;
      uniform float uTop;
      uniform float uLevel;
      uniform float uScale;
      attribute vec3 aRand;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        float ph = aRand.y * 6.2831;
        p.y = mod(p.y + uTime * (4.0 + aRand.x * 10.0) * (0.6 + uLevel * 0.6), uTop);
        p.x += sin(uTime * 0.9 + ph) * 0.8;
        p.z += cos(uTime * 0.8 + ph) * 0.8;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uScale * min((0.8 + aRand.z * 2.0) * (560.0 / -mv.z), 7.0);
        float rise = p.y / uTop;
        vAlpha = uLevel * smoothstep(0.0, 0.06, rise) * (1.0 - smoothstep(0.75, 1.0, rise))
               * (0.35 + 0.65 * aRand.z) * (0.55 + 0.45 * sin(uTime * 3.0 + ph * 3.0));
      }
    `,
  );
  return { geometry, material };
}

const IDLE_LEVEL = 0.1;

/** Sparks rising up the facades of the hovered or open building. */
export function Sparks({ active, hovered, animate }: { active: ZoneId | null; hovered: ZoneId | null; animate: boolean }) {
  return (
    <>
      {zones.map((z) => (
        <ZoneSparks
          key={z.id}
          zone={z}
          level={active === z.id ? 1 : hovered === z.id ? 0.8 : IDLE_LEVEL}
          animate={animate}
        />
      ))}
    </>
  );
}

function ZoneSparks({ zone, level, animate }: { zone: Zone; level: number; animate: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => makeSparks(zone), [zone]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ viewport, invalidate }, dt) => {
    const u = (ref.current?.material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (!u) return;
    const step = Math.min(dt, 0.1);
    u.uScale.value = viewport.dpr;
    if (animate) u.uTime.value += step;
    const diff = level - u.uLevel.value;
    if (Math.abs(diff) > 0.002) {
      u.uLevel.value += diff * (1 - Math.exp(-step * 4));
      invalidate();
    }
  });

  return <points ref={ref} geometry={geometry} material={material} renderOrder={3} />;
}

/* ------------------------------------------------------------------ */
/*  Glow: bloom on the model's emissive materials                       */
/* ------------------------------------------------------------------ */

/**
 * Renders the scene into a half-float buffer, so emissive surfaces keep their real (above 1)
 * brightness, and blooms only what is brighter than `threshold`: lamps, LED strips, lit
 * signs. Billboards and the sky stay below it and remain crisp. Tone mapping then happens
 * once, in the output pass.
 */
export function Glow({ strength, radius = 0.55, threshold = 1 }: { strength: number; radius?: number; threshold?: number }) {
  const get = useThree((s) => s.get);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const dpr = useThree((s) => s.viewport.dpr);
  const composerRef = useRef<EffectComposer | null>(null);
  const bloomRef = useRef<UnrealBloomPass | null>(null);

  useEffect(() => {
    const { gl, scene, camera, size, viewport } = get();
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(gl, target);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), strength, radius, threshold);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    composer.setPixelRatio(viewport.dpr);
    composer.setSize(size.width, size.height);
    composerRef.current = composer;
    bloomRef.current = bloom;
    return () => {
      composerRef.current = null;
      bloomRef.current = null;
      bloom.dispose();
      composer.dispose();
      target.dispose();
    };
    // the pass is built once; useFrame keeps its settings current
  }, [get]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const c = composerRef.current;
    if (!c) return;
    c.setPixelRatio(dpr);
    c.setSize(width, height);
    get().invalidate();
  }, [get, width, height, dpr]);

  // Taking a positive priority hands rendering over from the canvas to the composer.
  useFrame((_, dt) => {
    const bloom = bloomRef.current;
    if (bloom) {
      // ease, so the glow settles as the camera closes in on a building
      bloom.strength += (strength - bloom.strength) * (1 - Math.exp(-Math.min(dt, 0.1) * 3));
      bloom.radius = radius;
      bloom.threshold = threshold;
    }
    composerRef.current?.render(dt);
  }, 1);

  return null;
}
