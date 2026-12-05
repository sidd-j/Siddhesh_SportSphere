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
import { zones, type Zone, type ZoneId } from "./zones";

/**
 * Atmosphere around the city: a deep navy backdrop, a cyan halo, wet reflective ground,
 * particles and bloom.
 *
 * Reflections: "Rogland Clear Night" by Poly Haven (CC0). The 1k HDR is not shown; it only
 * gives the glossy ground, roads and roofs something to catch.
 */
export const FOG = "#0a1426";
const ICE = new THREE.Color("#7fd8ff");
const CYAN = new THREE.Color("#22c8ff");

/** Screen-space navy gradient behind everything, brightest just above the city. */
function backdropTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(140, 96, 0, 128, 110, 190);
  grad.addColorStop(0, "#123058");
  grad.addColorStop(0.45, "#0b1b36");
  grad.addColorStop(1, "#040812");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Turns the panorama: Y sets where the planet sits around the city, X tilts it up or down. */
const SPACE_ROTATION = new THREE.Euler(-0.22, -2.0, 0);
/** Under 1 so the planet stays behind the city rather than competing with it. */
const SPACE_INTENSITY = 0.18;

/**
 * The navy gradient shows while "Artificial planet close" (graded from the HDR into a WebP,
 * 8k on desktop, 4k on phones) loads, then the space panorama fades in over it. In the WebP
 * the planet is shrunk from the HDR's ~97 degrees to ~7 and placed up and to the right of the
 * city in the overview; the space it filled is patched with star field from the same panorama.
 */
export function Backdrop({ compact }: { compact: boolean }) {
  const get = useThree((s) => s.get);
  const fade = useRef<{ tex: THREE.Texture | null; t: number }>({ tex: null, t: 0 });

  useEffect(() => {
    const { scene, invalidate } = get();
    let alive = true;
    let env: THREE.DataTexture | null = null;
    let space: THREE.Texture | null = null;
    const bg = backdropTexture();
    scene.background = bg;
    scene.backgroundIntensity = 1;
    scene.environmentIntensity = 0.35;
    new THREE.TextureLoader().load(withBasePath(compact ? "/env/space-4k.webp" : "/env/space-8k.webp"), (t) => {
      if (!alive) return t.dispose();
      t.mapping = THREE.EquirectangularReflectionMapping;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      space = t;
      scene.background = t;
      scene.backgroundRotation.copy(SPACE_ROTATION);
      scene.backgroundIntensity = 0;
      fade.current = { tex: t, t: 0 };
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
      if (scene.background === bg || scene.background === space) scene.background = null;
      if (scene.environment === env) scene.environment = null;
      bg.dispose();
      space?.dispose();
      env?.dispose();
    };
  }, [get, compact]);

  useFrame(({ scene, invalidate }, dt) => {
    const f = fade.current;
    if (!f.tex || f.t >= 1) return;
    f.t = Math.min(1, f.t + dt / 1.2);
    scene.backgroundIntensity = SPACE_INTENSITY * f.t * f.t * (3 - 2 * f.t);
    invalidate();
  });

  return null;
}

/**
 * A thin cyan arc behind the block, like the rim of a glass dome. It always faces the
 * camera and sits a little behind the city's centre, fading out toward its ends.
 */
const HALO_FWD = new THREE.Vector3();

export function Halo({ center, radius }: { center: [number, number, number]; radius: number }) {
  const ref = useRef<THREE.Line>(null);
  const line = useMemo(() => {
    const n = 180;
    const pos = new Float32Array((n + 1) * 3);
    const col = new Float32Array((n + 1) * 4);
    for (let i = 0; i <= n; i++) {
      const a = THREE.MathUtils.lerp(0.06, Math.PI - 0.06, i / n);
      pos.set([Math.cos(a) * radius, Math.sin(a) * radius, 0], i * 3);
      const fade = Math.pow(Math.sin(a), 1.6);
      col.set([CYAN.r, CYAN.g, CYAN.b, 0.55 * fade], i * 4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(col, 4));
    const material = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false });
    return new THREE.Line(geometry, material);
  }, [radius]);
  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  useFrame(({ camera }) => {
    const l = ref.current;
    if (!l) return;
    camera.getWorldDirection(HALO_FWD);
    HALO_FWD.y = 0;
    HALO_FWD.normalize();
    l.position.set(center[0], center[1], center[2]).addScaledVector(HALO_FWD, radius * 0.35);
    l.quaternion.copy(camera.quaternion);
  });

  return <primitive ref={ref} object={line} renderOrder={-1} />;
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
