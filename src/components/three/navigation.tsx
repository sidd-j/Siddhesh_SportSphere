"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OVERVIEW } from "./zones";

/**
 * Free look over the city while no building is open: drag to orbit, right-drag (or shift-drag)
 * to pan, wheel to zoom toward the cursor; on touch, one finger orbits and two pinch and pan.
 * Double-click empty space to return to the overview. The camera rig eases toward the view
 * this describes, so input stays smooth.
 */
export type Nav = {
  /** Angle around the target, from +z toward +x. */
  yaw: number;
  /** Angle above the ground plane. */
  pitch: number;
  dist: number;
  target: THREE.Vector3;
  /** Time of the last input, so the rig can follow it closely. */
  live: number;
  /** Pixels the pointer has travelled since it went down: clicks after a drag are ignored. */
  moved: number;
  dragging: boolean;
};

const LIMITS = {
  // never below roof level or inside the towers: closer looks are what opening a building is for
  pitch: [THREE.MathUtils.degToRad(14), THREE.MathUtils.degToRad(82)],
  dist: [190, 720],
  x: [-75, 95],
  z: [-60, 110],
} as const;

/** How far the pointer may move and still count as a click. */
export const CLICK_SLOP = 6;

function overviewNav() {
  const t = new THREE.Vector3(...OVERVIEW.t);
  const o = new THREE.Vector3(...OVERVIEW.p).sub(t);
  const dist = o.length();
  return { yaw: Math.atan2(o.x, o.z), pitch: Math.asin(o.y / dist), dist, target: t };
}

export function makeNav(): Nav {
  return { ...overviewNav(), live: 0, moved: 0, dragging: false };
}

export function resetNav(nav: Nav) {
  Object.assign(nav, overviewNav());
  nav.live = performance.now();
}

/** Camera position and target for the free view. */
export function navView(nav: Nav, out: { pos: THREE.Vector3; look: THREE.Vector3 }) {
  const c = Math.cos(nav.pitch);
  out.look.copy(nav.target);
  out.pos.set(Math.sin(nav.yaw) * c, Math.sin(nav.pitch), Math.cos(nav.yaw) * c).multiplyScalar(nav.dist).add(nav.target);
}

/** True while the user is steering, so the rig follows closely instead of drifting. */
export const isSteering = (nav: Nav) => nav.dragging || performance.now() - nav.live < 350;

function clampNav(nav: Nav) {
  nav.pitch = THREE.MathUtils.clamp(nav.pitch, LIMITS.pitch[0], LIMITS.pitch[1]);
  nav.dist = THREE.MathUtils.clamp(nav.dist, LIMITS.dist[0], LIMITS.dist[1]);
  nav.target.x = THREE.MathUtils.clamp(nav.target.x, LIMITS.x[0], LIMITS.x[1]);
  nav.target.z = THREE.MathUtils.clamp(nav.target.z, LIMITS.z[0], LIMITS.z[1]);
}

const tmp = {
  right: new THREE.Vector3(),
  fwd: new THREE.Vector3(),
  ndc: new THREE.Vector2(),
  ray: new THREE.Raycaster(),
  plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
  hit: new THREE.Vector3(),
};

type Props = {
  navRef: MutableRefObject<Nav>;
  /** A building is open: the camera belongs to it, so input is ignored. */
  locked: boolean;
  hovered: boolean;
};

export function Navigator({ navRef, locked, hovered }: Props) {
  const get = useThree((s) => s.get);
  // read by the listeners, so hovering a building mid-drag doesn't re-bind them
  const hoverRef = useRef(hovered);

  useEffect(() => {
    hoverRef.current = hovered;
    const el = get().gl.domElement;
    if (locked) {
      el.style.cursor = "";
      return;
    }
    el.style.cursor = navRef.current.dragging ? "grabbing" : hovered ? "pointer" : "grab";
  }, [get, navRef, locked, hovered]);

  useEffect(() => {
    if (locked) return;
    const el = get().gl.domElement;
    const nav = navRef.current;
    const pts = new Map<number, { x: number; y: number }>();
    let mode: "orbit" | "pan" = "orbit";
    let pinch = 0;
    const mid = { x: 0, y: 0 };

    const touched = () => {
      nav.live = performance.now();
      clampNav(nav);
      get().invalidate();
    };

    /** World units per screen pixel at the target's distance. */
    const unitsPerPx = () => {
      const cam = get().camera as THREE.PerspectiveCamera;
      return (2 * nav.dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / Math.max(1, el.clientHeight);
    };

    const orbit = (dx: number, dy: number) => {
      nav.yaw -= dx * 0.0045;
      nav.pitch += dy * 0.004;
    };

    // Grab the ground: dragging right slides the city right, dragging down pulls it closer.
    const pan = (dx: number, dy: number) => {
      const s = unitsPerPx();
      tmp.right.set(Math.cos(nav.yaw), 0, -Math.sin(nav.yaw));
      tmp.fwd.set(-Math.sin(nav.yaw), 0, -Math.cos(nav.yaw));
      nav.target.addScaledVector(tmp.right, -dx * s);
      nav.target.addScaledVector(tmp.fwd, (dy * s) / Math.max(0.35, Math.sin(nav.pitch)));
    };

    /** Zooms by `scale`, keeping the ground point under (x, y) roughly in place. */
    const zoomAt = (scale: number, x: number, y: number) => {
      const before = nav.dist;
      nav.dist = THREE.MathUtils.clamp(nav.dist * scale, LIMITS.dist[0], LIMITS.dist[1]);
      const f = 1 - nav.dist / before;
      if (f === 0) return;
      const r = el.getBoundingClientRect();
      tmp.ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      tmp.ray.setFromCamera(tmp.ndc, get().camera);
      tmp.plane.constant = -nav.target.y;
      if (tmp.ray.ray.intersectPlane(tmp.plane, tmp.hit)) nav.target.lerp(tmp.hit, f);
    };

    const updatePinch = () => {
      const [a, b] = [...pts.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
      mid.x = (a.x + b.x) / 2;
      mid.y = (a.y + b.y) / 2;
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 2) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture(e.pointerId);
      if (pts.size === 1) {
        nav.moved = 0;
        mode = e.button === 2 || e.shiftKey || e.ctrlKey || e.metaKey ? "pan" : "orbit";
      } else if (pts.size === 2) updatePinch();
    };

    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      nav.moved += Math.abs(dx) + Math.abs(dy);
      if (nav.moved <= CLICK_SLOP) return;
      if (!nav.dragging) {
        nav.dragging = true;
        el.style.cursor = "grabbing";
      }
      if (pts.size >= 2) {
        const px = mid.x;
        const py = mid.y;
        const was = pinch;
        updatePinch();
        if (was > 0 && pinch > 0) zoomAt(was / pinch, mid.x, mid.y);
        pan(mid.x - px, mid.y - py);
      } else if (mode === "pan") pan(dx, dy);
      else orbit(dx, dy);
      touched();
    };

    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (pts.size === 1) {
        // the finger left behind carries on orbiting from where it is
        mode = "orbit";
        pinch = 0;
      }
      if (pts.size === 0 && nav.dragging) {
        nav.dragging = false;
        el.style.cursor = "grab";
        touched();
      }
    };

    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const step = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
      // trackpad pinch arrives as ctrl + wheel with small deltas: make it as quick as a wheel
      zoomAt(Math.exp(THREE.MathUtils.clamp(step, -120, 120) * (e.ctrlKey ? 0.008 : 0.001)), e.clientX, e.clientY);
      touched();
    };

    const dbl = () => {
      // a double-click on a building has already opened it
      if (!hoverRef.current) {
        resetNav(nav);
        get().invalidate();
      }
    };

    const menu = (e: Event) => e.preventDefault();

    el.style.touchAction = "none";
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("dblclick", dbl);
    el.addEventListener("contextmenu", menu);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("dblclick", dbl);
      el.removeEventListener("contextmenu", menu);
      nav.dragging = false;
    };
  }, [get, navRef, locked]);

  return null;
}
