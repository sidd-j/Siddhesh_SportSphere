"use client";

import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { withBasePath } from "@/lib/sitePath";
import { restyleCity } from "./cityLook";
import { Backdrop, BaseGlow, FOG, Glow, Motes, SKY_LAYER, Sparks, WetGround } from "./CityAtmosphere";
import { CLICK_SLOP, Navigator, isSteering, makeNav, navView, resetNav, type Nav } from "./navigation";
import { OVERVIEW, zoneById, zoneView, zones, type Zone, type ZoneId } from "./zones";

const MODEL_URL = withBasePath("/models/city.glb");
/** Bloom picks up only what is brighter than this (before tone mapping): emissive surfaces. */
const BLOOM_THRESHOLD = 1.1;
/** The final tone-mapping pass dulls the cards' flat colours; this restores them. */
const BOARD_GAIN = new THREE.Color(1.3, 1.3, 1.3);
/** Callout cards are drawn a little smaller than their slot in zones.ts, on a longer stem. */
const CARD_SCALE = 0.9;
const CARD_CYAN = "#2fd4ff";
/** Above the bloom threshold, so the stems and their roof lights glow. */
const STEM_GLOW = new THREE.Color(0.25, 1.1, 1.6);
const DOT_GLOW = new THREE.Color(0.6, 2.2, 3);
const ICE = "#5fd6ff";
/** The square base the block stands on (model units): centre on x/z, half its side, underside. */
const SLAB = { center: [10, 25] as [number, number], half: 68, bottom: -4 };

export type Pointer = { x: number; y: number };
/** Screen position of the open zone's billboard, for the leader line to its panel. */
export type AnchorFn = (x: number, y: number) => void;

type Props = {
  active: ZoneId | null;
  hovered: ZoneId | null;
  onHover: (id: ZoneId | null) => void;
  onSelect: (id: ZoneId) => void;
  pointerRef: MutableRefObject<Pointer>;
  kickRef: MutableRefObject<(() => void) | null>;
  anchorRef: MutableRefObject<AnchorFn | null>;
  /** Set by the canvas: puts the free camera back on the overview. */
  resetRef: MutableRefObject<(() => void) | null>;
  compact: boolean;
  reducedMotion: boolean;
  onReady: () => void;
};

/**
 * The city at night with a billboard on each section's building. Renders on demand: frames
 * are drawn only while the camera travels or something on screen changes.
 */
export default function CityWorldCanvas(props: Props) {
  const { compact, reducedMotion } = props;
  const navRef = useRef<Nav>(makeNav());
  // Drifting particles need every frame; with reduced motion they hold still and the
  // canvas only draws when the camera moves.
  const animate = !reducedMotion;
  return (
    <Canvas
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      frameloop={animate ? "always" : "demand"}
      camera={{ position: OVERVIEW.p, fov: OVERVIEW.fov, near: 1, far: 1600 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, scene, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
        scene.fog = new THREE.FogExp2(FOG, 0.0008);
        camera.layers.enable(SKY_LAYER);
      }}
      onPointerMissed={() => props.onHover(null)}
    >
      {/* blue night fill from the nebula; the lit windows and lamps do most of the lighting */}
      <hemisphereLight args={["#4f7bd0", "#050c1c", 1.15]} />
      {/* cool moonlight from behind the towers, for blue rim light on roofs and edges */}
      <directionalLight position={[180, 240, 200]} intensity={1.6} color="#7fa8ff" />
      {/* soft key from the camera side, high up, so facades keep their colour */}
      <directionalLight position={[-160, 260, -140]} intensity={1.05} color="#cfdcff" />
      <Backdrop compact={compact} />
      <BaseGlow center={SLAB.center} half={SLAB.half} bottom={SLAB.bottom} />
      {/* mirror pass draws the city twice: desktop only */}
      {!compact && <WetGround x0={-55} x1={74} z0={-40} z1={90} y={0.03} strength={0.55} />}
      <Motes count={compact ? 900 : 2200} animate={animate} />
      <Sparks active={props.active} hovered={props.hovered} animate={animate} />
      <Navigator navRef={navRef} locked={props.active !== null} hovered={props.hovered !== null} />
      <Rig {...props} navRef={navRef} />
      {/* softer up close, where lit windows fill the screen */}
      <Glow strength={(compact ? 0.72 : 0.95) * (props.active ? 0.55 : 1)} radius={0.6} threshold={BLOOM_THRESHOLD} />
      <Suspense fallback={null}>
        <City onReady={props.onReady} />
        <Zones {...props} navRef={navRef} />
      </Suspense>
    </Canvas>
  );
}

function City({ onReady }: { onReady: () => void }) {
  const gltf = useLoader(GLTFLoader, MODEL_URL, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });
  // The project dialog can show the same model in its own canvas, and an Object3D lives in
  // one scene only, so this canvas gets its own copy (geometry and materials are shared).
  const city = useMemo(() => {
    const copy = gltf.scene.clone(true);
    restyleCity(copy);
    return copy;
  }, [gltf]);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    invalidate();
    onReady();
  }, [invalidate, onReady]);

  return <primitive object={city} />;
}

/* ------------------------------------------------------------------ */
/*  Zones: click volume, hover outline and billboard per building       */
/* ------------------------------------------------------------------ */

type NavProps = { navRef: MutableRefObject<Nav> };

function Zones({ active, hovered, onHover, onSelect, navRef }: Props & NavProps) {
  const fonts = useFontsReady();
  return (
    <>
      {zones.map((z) => (
        <ZoneObject
          key={z.id}
          zone={z}
          lit={hovered === z.id || active === z.id}
          hovered={hovered === z.id}
          fonts={fonts}
          onHover={onHover}
          onSelect={onSelect}
          navRef={navRef}
        />
      ))}
    </>
  );
}

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

function ZoneObject({
  zone: z,
  lit,
  hovered,
  fonts,
  onHover,
  onSelect,
  navRef,
}: NavProps & {
  zone: Zone;
  lit: boolean;
  hovered: boolean;
  fonts: boolean;
  onHover: (id: ZoneId | null) => void;
  onSelect: (id: ZoneId) => void;
}) {
  const [x0, x1, z0, z1, h] = z.box;
  const size: [number, number, number] = [x1 - x0, h, z1 - z0];
  const center: [number, number, number] = [(x0 + x1) / 2, h / 2, (z0 + z1) / 2];

  const handlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      // sweeping across buildings while orbiting shouldn't light them up
      if (!navRef.current.dragging) onHover(z.id);
    },
    onPointerOut: () => onHover(null),
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      // the end of a drag is not a click
      if (navRef.current.moved <= CLICK_SLOP) onSelect(z.id);
    },
  };

  const edges = useMemo(() => {
    const [a0, a1, b0, b1, hh] = z.box;
    return new THREE.EdgesGeometry(new THREE.BoxGeometry(a1 - a0, hh, b1 - b0));
  }, [z]);

  return (
    <group>
      {/* invisible click volume: cheap to raycast, unlike the 865k-triangle city */}
      <mesh position={center} {...handlers}>
        <boxGeometry args={size} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <lineSegments geometry={edges} position={center} visible={hovered}>
        <lineBasicMaterial color={ICE} transparent opacity={0.6} fog={false} />
      </lineSegments>
      <Billboard zone={z} lit={lit} fonts={fonts} handlers={handlers} />
    </group>
  );
}

/* ---- Billboard ---------------------------------------------------- */

function cssFont(variable: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v || fallback;
}

type Icon = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => void;

/** Line icons for the callouts, drawn into a square of side `s` at (x, y). */
const ICONS: Record<ZoneId, Icon> = {
  about: (g, x, y, s) => {
    g.beginPath();
    g.arc(x + s / 2, y + s * 0.33, s * 0.2, 0, Math.PI * 2);
    g.moveTo(x + s * 0.12, y + s * 0.95);
    g.quadraticCurveTo(x + s * 0.12, y + s * 0.6, x + s / 2, y + s * 0.6);
    g.quadraticCurveTo(x + s * 0.88, y + s * 0.6, x + s * 0.88, y + s * 0.95);
    g.stroke();
  },
  experience: (g, x, y, s) => {
    g.beginPath();
    [0.35, 0.6, 0.85].forEach((hgt, k) => {
      const bx = x + s * (0.14 + k * 0.27);
      g.rect(bx, y + s * (0.92 - hgt), s * 0.16, s * hgt);
    });
    g.moveTo(x, y + s * 0.95);
    g.lineTo(x + s, y + s * 0.95);
    g.stroke();
  },
  projects: (g, x, y, s) => {
    g.beginPath();
    g.roundRect(x + s * 0.12, y + s * 0.15, s * 0.76, s * 0.52, s * 0.05);
    g.moveTo(x, y + s * 0.82);
    g.lineTo(x + s, y + s * 0.82);
    g.lineTo(x + s * 0.92, y + s * 0.92);
    g.lineTo(x + s * 0.08, y + s * 0.92);
    g.closePath();
    g.stroke();
  },
  skills: (g, x, y, s) => {
    g.beginPath();
    g.moveTo(x + s * 0.3, y + s * 0.22);
    g.lineTo(x + s * 0.04, y + s * 0.5);
    g.lineTo(x + s * 0.3, y + s * 0.78);
    g.moveTo(x + s * 0.7, y + s * 0.22);
    g.lineTo(x + s * 0.96, y + s * 0.5);
    g.lineTo(x + s * 0.7, y + s * 0.78);
    g.moveTo(x + s * 0.58, y + s * 0.12);
    g.lineTo(x + s * 0.42, y + s * 0.88);
    g.stroke();
  },
  contact: (g, x, y, s) => {
    g.beginPath();
    g.roundRect(x + s * 0.04, y + s * 0.2, s * 0.92, s * 0.62, s * 0.06);
    g.moveTo(x + s * 0.06, y + s * 0.24);
    g.lineTo(x + s / 2, y + s * 0.56);
    g.lineTo(x + s * 0.94, y + s * 0.24);
    g.stroke();
  },
};

/** A floating callout card: dark glass, cyan frame, icon, title and caption. */
function drawBoard(z: Zone, lit: boolean) {
  const W = 1024;
  const H = Math.round((W * z.board.h) / z.board.w);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const sans = cssFont("--font-geist-sans", "system-ui, sans-serif");
  const mono = cssFont("--font-geist-mono", "ui-monospace, monospace");
  const frame = lit ? "#bff3ff" : CARD_CYAN;
  const inset = 22;
  const r = 34;

  // card with a soft cyan glow around its frame
  g.save();
  g.shadowColor = CARD_CYAN;
  g.shadowBlur = lit ? 26 : 16;
  g.beginPath();
  g.roundRect(inset, inset, W - inset * 2, H - inset * 2, r);
  g.fillStyle = lit ? "rgba(10, 52, 74, 0.94)" : "rgba(5, 14, 28, 0.86)";
  g.fill();
  g.lineWidth = lit ? 8 : 6;
  g.strokeStyle = frame;
  g.stroke();
  g.restore();

  // icon
  const pad = inset + 44;
  const s = Math.min(H - pad * 2, H * 0.5);
  g.lineWidth = Math.max(6, s * 0.07);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = lit ? "#e9fbff" : CARD_CYAN;
  ICONS[z.id](g, pad, (H - s) / 2, s);

  // title, shrunk to fit beside the icon
  const tx = pad + s + 44;
  const maxW = W - tx - pad;
  const title = z.headline.toUpperCase();
  let size = Math.round(H * 0.36);
  g.font = `600 ${size}px ${sans}`;
  while (g.measureText(title).width > maxW && size > 18) {
    size -= 3;
    g.font = `600 ${size}px ${sans}`;
  }
  g.textBaseline = "alphabetic";
  g.fillStyle = "#f2fbff";
  g.fillText(title, tx, H * 0.5 + size * 0.2);

  const caption = lit ? "Open  ->" : z.caption;
  let small = Math.round(size * 0.55);
  g.font = `500 ${small}px ${mono}`;
  while (g.measureText(caption).width > maxW && small > 12) {
    small -= 2;
    g.font = `500 ${small}px ${mono}`;
  }
  g.fillStyle = lit ? "#bdefff" : "#8fb6c8";
  g.fillText(caption, tx, H * 0.5 + size * 0.2 + size * 0.85);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

type Handlers = {
  onPointerOver: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut: () => void;
  onClick: (e: ThreeEvent<MouseEvent>) => void;
};

function Billboard({ zone: z, lit, fonts, handlers }: { zone: Zone; lit: boolean; fonts: boolean; handlers: Handlers }) {
  const textures = useMemo(() => [drawBoard(z, false), drawBoard(z, true)], [z, fonts]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  const { w, h, p } = z.board;
  const cw = w * CARD_SCALE;
  const ch = h * CARD_SCALE;
  // a thin glowing stem from the card down to the roof, with a light where it lands
  const stem = Math.max(0, p[1] - ch / 2 - z.roof);
  const ref = useRef<THREE.Group>(null);
  // turn to face the camera (about Y only), so the card reads from any side
  useFrame(({ camera }) => {
    if (ref.current) ref.current.rotation.y = Math.atan2(camera.position.x - p[0], camera.position.z - p[2]);
  });
  return (
    <group ref={ref} position={p} {...handlers}>
      <mesh renderOrder={5}>
        <planeGeometry args={[cw, ch]} />
        <meshBasicMaterial map={textures[lit ? 1 : 0]} color={BOARD_GAIN} transparent depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
      {stem > 0.5 && (
        <>
          <mesh position={[0, -ch / 2 - stem / 2, 0]}>
            <boxGeometry args={[0.22, stem, 0.22]} />
            <meshBasicMaterial color={STEM_GLOW} toneMapped={false} fog={false} />
          </mesh>
          <mesh position={[0, -ch / 2 - stem, 0]}>
            <sphereGeometry args={[lit ? 0.9 : 0.65, 16, 12]} />
            <meshBasicMaterial color={DOT_GLOW} toneMapped={false} fog={false} />
          </mesh>
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Camera                                                             */
/* ------------------------------------------------------------------ */

const tmp = {
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  right: new THREE.Vector3(),
  up: new THREE.Vector3(0, 1, 0),
  anchor: new THREE.Vector3(),
};

function Rig({ active, pointerRef, kickRef, anchorRef, resetRef, compact, reducedMotion, navRef }: Props & NavProps) {
  const invalidate = useThree((s) => s.invalidate);
  const cur = useRef<{ pos: THREE.Vector3; look: THREE.Vector3; sx: number; sy: number } | null>(null);

  useEffect(() => {
    kickRef.current = invalidate;
    return () => {
      kickRef.current = null;
    };
  }, [kickRef, invalidate]);

  useEffect(() => {
    resetRef.current = () => {
      resetNav(navRef.current);
      invalidate();
    };
    return () => {
      resetRef.current = null;
    };
  }, [resetRef, navRef, invalidate]);

  // A new destination needs a frame to start the flight.
  useEffect(() => invalidate(), [active, compact, invalidate]);

  useFrame(({ camera, size }, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const zone = zoneById(active);
    const nav = navRef.current;
    const pos = tmp.pos;
    const look = tmp.look;
    if (zone) {
      const view = zoneView(zone);
      pos.set(...view.p);
      look.set(...view.t);
      // On phones the building shares the screen with a bottom sheet: step back so it fits.
      if (compact) pos.sub(look).multiplyScalar(1.3).add(look);
    } else navView(nav, tmp);

    // Parallax only while a building is open; over the city the mouse steers the camera.
    if (zone && !reducedMotion) {
      const ptr = pointerRef.current;
      const dist = pos.distanceTo(look);
      tmp.right.subVectors(look, pos).cross(tmp.up).normalize();
      pos.addScaledVector(tmp.right, ptr.x * dist * 0.025);
      pos.y -= ptr.y * dist * 0.02;
    }

    // Frame the building beside its panel: left of a right-hand panel on desktop,
    // above a bottom sheet on phones.
    const sx = compact ? 0 : zone ? 0.2 : -0.06;
    const sy = compact ? (zone ? 0.24 : 0.08) : 0;

    if (!cur.current) cur.current = { pos: pos.clone(), look: look.clone(), sx, sy };
    const c = cur.current;
    // follow the user's hand closely; fly between views slowly
    const rate = !zone && isSteering(nav) ? 12 : 2.6;
    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * rate);
    c.pos.lerp(pos, k);
    c.look.lerp(look, k);
    c.sx += (sx - c.sx) * k;
    c.sy += (sy - c.sy) * k;

    cam.position.copy(c.pos);
    cam.lookAt(c.look);
    // Portrait screens are narrow: widen the view rather than pull the camera back.
    const fov = OVERVIEW.fov * (compact ? 1.5 : 1);
    if (cam.fov !== fov) cam.fov = fov;
    const w = size.width;
    const h = size.height;
    cam.setViewOffset(w, h, c.sx * w, c.sy * h, w, h); // also updates the projection
    cam.updateMatrixWorld();

    if (zone && anchorRef.current) {
      const a = tmp.anchor.set(zone.board.p[0], zone.board.p[1] - zone.board.h / 2, zone.board.p[2]).project(cam);
      anchorRef.current(((a.x + 1) / 2) * w, ((1 - a.y) / 2) * h);
    }

    const moving = c.pos.distanceToSquared(pos) > 0.01 || c.look.distanceToSquared(look) > 0.01 || Math.abs(c.sx - sx) > 1e-4 || Math.abs(c.sy - sy) > 1e-4;
    if (moving) invalidate();
  });

  return null;
}
