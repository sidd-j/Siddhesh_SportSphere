"use client";

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { withBasePath } from "@/lib/sitePath";

export const MODEL_URL = withBasePath("/models/gull-watch.glb");

/** Written by DOM handlers in IslandStage, read every frame here. */
export type Interaction = {
  px: number; // pointer, -1..1 across the viewport
  py: number;
  dragTotal: number; // accumulated horizontal drag, radians
  dragging: boolean;
};

/** 0 at the top of the page, 1 at the bottom. */
export type SceneState = { progress: number };

type Props = {
  interaction: MutableRefObject<Interaction>;
  scene: MutableRefObject<SceneState>;
  live: boolean;
  reducedMotion: boolean;
  compact: boolean;
  onReady: () => void;
};

const palette = {
  teal: "#7cc7c7",
  fog: "#080b10",
};

/*
 * Scroll "chapters": as the page scrolls, the isometric camera orbits and lowers a little,
 * so the island feels like a place you walk past rather than a static backdrop.
 */
const camDirs = [
  new THREE.Vector3(1.0, 0.86, 1.15),
  new THREE.Vector3(0.75, 0.72, 1.3),
  new THREE.Vector3(0.2, 0.62, 1.4),
  new THREE.Vector3(-0.5, 0.66, 1.25),
  new THREE.Vector3(-0.95, 0.78, 1.0),
].map((v) => v.normalize());

export default function IslandCanvas({ interaction, scene, live, reducedMotion, compact, onReady }: Props) {
  return (
    <Canvas
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      frameloop={reducedMotion || !live ? "demand" : "always"}
      orthographic
      shadows="percentage"
      camera={{ position: [80, 70, 90], zoom: 14, near: -300, far: 600 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.localClippingEnabled = true;
      }}
    >
      <hemisphereLight args={["#d6ebe4", "#17201d", 0.9]} />
      <directionalLight
        castShadow
        position={[34, 48, 26]}
        intensity={2.5}
        color="#f4d8b0"
        shadow-mapSize={compact ? [512, 512] : [1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={160}
      />
      <directionalLight position={[-40, 16, -34]} intensity={1.3} color="#6fb3ad" />

      <CameraRig interaction={interaction} scene={scene} compact={compact} reducedMotion={reducedMotion} />

      <Rotator interaction={interaction} scene={scene} reducedMotion={reducedMotion}>
        <Suspense fallback={null}>
          <Island onReady={onReady} />
        </Suspense>
        {!reducedMotion && <Gulls />}
      </Rotator>

      <Sea reducedMotion={reducedMotion} />
    </Canvas>
  );
}

/* ------------------------------------------------------------------ */

function CameraRig({
  interaction,
  scene,
  compact,
  reducedMotion,
}: {
  interaction: MutableRefObject<Interaction>;
  scene: MutableRefObject<SceneState>;
  compact: boolean;
  reducedMotion: boolean;
}) {
  const dir = useRef(camDirs[0].clone());
  const tmp = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3(0, 4, 0));
  const shift = useRef<number | null>(null);

  useFrame(({ camera, size }) => {
    const cam = camera as THREE.OrthographicCamera;
    const w = size.width;
    const h = size.height;

    // Zoom so the island fills the right-hand side on desktop, or the upper band on mobile.
    const zoom = compact ? Math.min(w / 54, h / 96) : Math.min(h / 50, (w * 0.56) / 52);
    if (Math.abs(cam.zoom - zoom) > 1e-3) cam.zoom = zoom;

    // Camera direction follows the scroll "chapters", plus a little pointer parallax.
    const p = THREE.MathUtils.clamp(scene.current.progress, 0, 1);
    const f = reducedMotion ? 0 : p * (camDirs.length - 1);
    const i = Math.min(camDirs.length - 2, Math.floor(f));
    const v = tmp.current.lerpVectors(camDirs[i], camDirs[i + 1], f - i);
    v.x += interaction.current.px * 0.05;
    v.y -= interaction.current.py * 0.04;
    v.normalize();
    dir.current.lerp(v, 0.06).normalize();

    cam.position.copy(dir.current).multiplyScalar(160).add(look.current);
    cam.lookAt(look.current);

    // Screen-space offset: island sits right of the text on desktop and drifts further right past the hero.
    const target = compact ? 0 : -w * (0.19 + Math.min(p * 5, 1) * 0.06);
    shift.current = shift.current === null ? target : shift.current + (target - shift.current) * 0.08;
    cam.setViewOffset(w, h, shift.current, compact ? h * 0.24 : 0, w, h); // also refreshes the projection
  });

  return null;
}

/** Auto-rotation + drag with inertia + a gentle bob. */
function Rotator({
  interaction,
  scene,
  reducedMotion,
  children,
}: {
  interaction: MutableRefObject<Interaction>;
  scene: MutableRefObject<SceneState>;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const spin = useRef({ angle: -0.5, vel: 0, seen: 0 });

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const s = spin.current;
    const i = interaction.current;
    const delta = i.dragTotal - s.seen;
    s.seen = i.dragTotal;
    if (i.dragging) {
      s.angle += delta;
      s.vel = delta;
    } else {
      s.angle += delta + s.vel;
      s.vel *= 0.94;
    }
    if (!reducedMotion) s.angle += Math.min(dt, 0.05) * 0.05;
    const scrollTurn = reducedMotion ? 0 : scene.current.progress * Math.PI * 0.5;
    g.rotation.set(0, s.angle + scrollTurn, 0);
    g.position.y = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.5) * 0.25;
  });

  return <group ref={ref}>{children}</group>;
}

function Island({ onReady }: { onReady: () => void }) {
  const gltf = useLoader(GLTFLoader, MODEL_URL);

  const root = useMemo(() => {
    const obj = gltf.scene.clone(true);
    // The model extends ~8 m under the sea; clip it at the waterline.
    const waterline = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.6);
    obj.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const clipped = mats.map((m) => {
        const c = m.clone();
        c.clippingPlanes = [waterline];
        return c;
      });
      mesh.material = Array.isArray(mesh.material) ? clipped : clipped[0];
    });
    const box = new THREE.Box3().setFromObject(obj);
    const c = box.getCenter(new THREE.Vector3());
    obj.position.set(-c.x, 0, -c.z);
    return obj;
  }, [gltf]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  return <primitive object={root} />;
}

/* ---- Sea: transparent radial water that dissolves into the page ---- */

const seaVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const seaFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTeal;
  varying vec2 vPos;
  void main() {
    float d = length(vPos);
    float fade = 1.0 - smoothstep(16.0, 44.0, d);
    vec3 deep = vec3(0.028, 0.075, 0.085);
    vec3 shallow = vec3(0.07, 0.22, 0.22);
    vec3 col = mix(deep, shallow, 1.0 - smoothstep(12.0, 26.0, d));
    float ripple = smoothstep(0.94, 1.0, sin(d * 0.7 - uTime * 0.8)) * (1.0 - smoothstep(18.0, 40.0, d));
    col += uTeal * ripple * 0.12;
    // survey contour, like a line on a chart
    float contour = (1.0 - smoothstep(0.0, 0.12, abs(d - 24.0))) * 0.7;
    gl_FragColor = vec4(col + uTeal * contour * 0.5, fade * 0.9 + contour * 0.22);
  }
`;

function Sea({ reducedMotion }: { reducedMotion: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uTeal: { value: new THREE.Color(palette.teal) } }),
    [],
  );
  useFrame((_, dt) => {
    if (mat.current && !reducedMotion) mat.current.uniforms.uTime.value += dt;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.05}>
      <circleGeometry args={[50, 96]} />
      <shaderMaterial ref={mat} vertexShader={seaVertex} fragmentShader={seaFragment} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  );
}

/* ---- Gulls circling the watchtower -------------------------------- */

function Gull({ radius, height, speed, phase }: { radius: number; height: number; speed: number; phase: number }) {
  const ref = useRef<THREE.Group>(null);
  const left = useRef<THREE.Mesh>(null);
  const right = useRef<THREE.Mesh>(null);

  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.35, 0, 0, 0.35, 1.5, 0, 0.25], 3));
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase;
    const g = ref.current;
    if (!g) return;
    g.position.set(Math.cos(t) * radius, height + Math.sin(t * 2.3) * 0.8, Math.sin(t) * radius);
    g.rotation.y = -t;
    const flap = Math.sin(clock.elapsedTime * 9 + phase * 3) * 0.55;
    if (left.current) left.current.rotation.z = flap;
    if (right.current) right.current.rotation.z = -flap;
  });

  return (
    <group ref={ref} scale={0.75}>
      <mesh ref={left} geometry={wing} rotation-y={Math.PI}>
        <meshStandardMaterial color="#f1eee6" side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      <mesh ref={right} geometry={wing}>
        <meshStandardMaterial color="#f1eee6" side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  );
}

function Gulls() {
  return (
    <>
      <Gull radius={11} height={15} speed={0.32} phase={0} />
      <Gull radius={15} height={17} speed={0.26} phase={2.1} />
      <Gull radius={8} height={19} speed={0.38} phase={4.2} />
    </>
  );
}
