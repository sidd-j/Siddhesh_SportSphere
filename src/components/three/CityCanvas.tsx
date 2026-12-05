"use client";

import { Suspense, useEffect, useMemo } from "react";
import { Canvas, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { withBasePath } from "@/lib/sitePath";
import { restyleCity } from "./cityLook";

const MODEL_URL = withBasePath("/models/city.glb");

// Roughly the middle of the buildings; the model's own bounds include road stubs.
const TARGET: [number, number, number] = [12, 44, 20];
const CAMERA: [number, number, number] = [222, 146, -178];

type Props = { reducedMotion: boolean; onReady: () => void };

/** SportsSphere city. No shadows: at ~865k triangles a shadow pass would draw the whole city again. */
export default function CityCanvas({ reducedMotion, onReady }: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      // Orbiting renders on demand; auto-rotation keeps requesting frames itself.
      frameloop="demand"
      camera={{ position: CAMERA, fov: 34, near: 1, far: 1200 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
    >
      <hemisphereLight args={["#dbe9f2", "#5b6b74", 2.6]} />
      <directionalLight position={[140, 180, -60]} intensity={2.6} color="#f4d8b0" />
      <directionalLight position={[-120, 60, 120]} intensity={2.2} color="#9fc4cc" />
      <Controls reducedMotion={reducedMotion} />
      <Suspense fallback={null}>
        <City onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

function City({ onReady }: { onReady: () => void }) {
  const gltf = useLoader(GLTFLoader, MODEL_URL, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder);
  });

  // same night look as the site's city (materials are shared, so this runs once)
  const scene = useMemo(() => {
    restyleCity(gltf.scene);
    return gltf.scene;
  }, [gltf]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  return <primitive object={scene} />;
}

function Controls({ reducedMotion }: { reducedMotion: boolean }) {
  const camera = useThree((s) => s.camera);
  const canvas = useThree((s) => s.gl.domElement);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...TARGET);
    controls.enablePan = false;
    controls.enableZoom = false; // the wheel scrolls the dialog
    controls.enableDamping = true;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.48; // stay above the ground
    controls.autoRotate = !reducedMotion;
    controls.autoRotateSpeed = 0.6;
    if (controls.domElement) controls.domElement.style.touchAction = "pan-y"; // vertical swipes still scroll on tablets

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (controls.update(dt)) invalidate();
    };
    controls.update();
    invalidate();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      controls.dispose();
    };
  }, [camera, canvas, invalidate, reducedMotion]);

  return null;
}
