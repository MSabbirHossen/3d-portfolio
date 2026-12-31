"use client";

import React, { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** One app taken apart: its screen in front, the server behind it, the database last. */

export interface SceneProps {
  theme: "light" | "dark";
  screenshot: string;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
}

const palettes = {
  dark: {
    metal: "#8a8a9c",
    board: "#34344a",
    module: "#9a9ab2",
    disc: "#7c5cf0",
    rod: "#b8b8ca",
    signal: "#38bdf8",
    key: "#ffffff",
    rim: "#8b5cf6",
    fill: "#8fa3c8",
    ambient: 0.5,
    exposure: 1.05,
  },
  light: {
    metal: "#d9d9e6",
    board: "#c3c3d6",
    module: "#f4f4fa",
    disc: "#7c4ff0",
    rod: "#8f8fa6",
    signal: "#0284c7",
    key: "#ffffff",
    rim: "#c4b5fd",
    fill: "#bae6fd",
    ambient: 0.9,
    exposure: 1.1,
  },
} as const;

type Palette = (typeof palettes)["dark" | "light"];

const WIDTH = 3.36;
const HEIGHT = 1.98;
const GAP = 1.55;
const REST = { x: 0.24, y: -0.8 };
const AMBIENT_SECONDS = 14;

/**
 * Reports a lost graphics context. The listener goes when the scene does,
 * because Fiber drops the context itself soon after an unmount.
 */
function ContextWatch({ onFail }: { onFail: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFail);
    return () => canvas.removeEventListener("webglcontextlost", onFail);
  }, [canvas, onFail]);
  return null;
}

/** A small studio of light panels for the metal to reflect; no image download. */
function useStudio(palette: Palette) {
  const gl = useThree((state) => state.gl);
  const texture = useMemo(() => {
    const studio = new THREE.Scene();
    const panel = (
      color: string,
      power: number,
      size: [number, number],
      at: THREE.Vector3Tuple,
    ) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(...size),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(power),
          side: THREE.DoubleSide,
        }),
      );
      mesh.position.set(...at);
      mesh.lookAt(0, 0, 0);
      studio.add(mesh);
    };
    panel(palette.key, 5, [6, 3], [-3, 5, 4]);
    panel(palette.rim, 6, [2, 7], [6, 1, -2]);
    panel(palette.fill, 1.6, [3, 5], [-6, -1, 1]);
    panel(palette.key, 1.2, [10, 10], [0, -6, 2]);

    const generator = new THREE.PMREMGenerator(gl);
    const target = generator.fromScene(studio, 0.04);
    generator.dispose();
    studio.traverse((item) => {
      if (item instanceof THREE.Mesh) {
        item.geometry.dispose();
        item.material.dispose();
      }
    });
    return target.texture;
  }, [gl, palette]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Slab({ color, depth = 0.09 }: { color: string; depth?: number }) {
  const geometry = useMemo(() => new RoundedBoxGeometry(WIDTH, HEIGHT, depth, 4, 0.045), [depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} metalness={0.92} roughness={0.32} />
    </mesh>
  );
}

function Screen({ palette, screenshot }: { palette: Palette; screenshot: string }) {
  const image = useLoader(THREE.TextureLoader, screenshot);
  const texture = useMemo(() => {
    const copy = image.clone();
    copy.colorSpace = THREE.SRGBColorSpace;
    copy.anisotropy = 8;
    copy.needsUpdate = true;
    return copy;
  }, [image]);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <>
      <Slab color={palette.metal} />
      <mesh position={[0, 0, 0.047]}>
        <planeGeometry args={[WIDTH - 0.14, HEIGHT - 0.14]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </>
  );
}

/** Rows of server modules, each with a status light. */
const MODULES = Array.from({ length: 15 }, (_, index) => {
  const column = index % 5;
  const row = Math.floor(index / 5);
  return { key: index, x: -1.28 + column * 0.64, y: 0.58 - row * 0.58, tall: (column + row) % 3 };
});

function Server({ palette }: { palette: Palette }) {
  return (
    <>
      <Slab color={palette.board} />
      {MODULES.map(({ key, x, y, tall }) => (
        <group key={key} position={[x, y, 0.045]}>
          <mesh position={[0, 0, 0.05 + tall * 0.03]}>
            <boxGeometry args={[0.52, 0.42, 0.1 + tall * 0.06]} />
            <meshStandardMaterial color={palette.module} metalness={0.8} roughness={0.42} />
          </mesh>
          <mesh position={[0, -0.13, 0.105 + tall * 0.06]}>
            <boxGeometry args={[0.36, 0.025, 0.012]} />
            <meshBasicMaterial color={palette.signal} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Database({ palette }: { palette: Palette }) {
  return (
    <>
      {[-0.66, 0, 0.66].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh>
            <cylinderGeometry args={[1.02, 1.02, 0.5, 72]} />
            <meshStandardMaterial color={palette.disc} metalness={0.8} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.29, 0]}>
            <cylinderGeometry args={[0.96, 0.96, 0.08, 72]} />
            <meshStandardMaterial color={palette.board} metalness={0.9} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </>
  );
}

const CORNERS = [
  [-1, 1],
  [1, 1],
  [-1, -1],
  [1, -1],
] as const;

function Rods({ color }: { color: string }) {
  return (
    <>
      {CORNERS.map(([x, y]) => (
        <mesh
          key={`${x}${y}`}
          position={[x * (WIDTH / 2 - 0.12), y * (HEIGHT / 2 - 0.12), 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.018, 0.018, GAP * 2.14, 12]} />
          <meshStandardMaterial color={color} metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
    </>
  );
}

function ExplodedApp({
  palette,
  screenshot,
  pointer,
  onReady,
}: {
  palette: Palette;
  screenshot: string;
  pointer: RefObject<{ x: number; y: number }>;
  onReady: () => void;
}) {
  const environment = useStudio(palette);
  const root = useRef<THREE.Group>(null);
  const front = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);
  const time = useRef(0);
  const frames = useRef(0);

  // Everything here changes objects directly, so React does not render per frame.
  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    time.current += step;
    frames.current += 1;
    if (frames.current === 2) onReady();

    // Starts at zero, which is the pose in the still image.
    const wave = Math.sin((time.current / AMBIENT_SECONDS) * Math.PI * 2);
    front.current?.position.setZ(GAP + wave * 0.14);
    back.current?.position.setZ(-GAP - wave * 0.14);

    const group = root.current;
    if (!group || !pointer.current) return;
    group.position.y = wave * 0.05;
    const { damp } = THREE.MathUtils;
    group.rotation.y = damp(group.rotation.y, REST.y + pointer.current.x * 0.16, 3, step);
    group.rotation.x = damp(group.rotation.x, REST.x + pointer.current.y * 0.09, 3, step);
  });

  return (
    <>
      <primitive object={environment} attach="environment" />
      <ambientLight intensity={palette.ambient} />
      <directionalLight position={[-3, 5, 6]} intensity={2.2} color={palette.key} />
      <directionalLight position={[6, 1, -3]} intensity={2.4} color={palette.rim} />
      <group ref={root} rotation={[REST.x, REST.y, 0]}>
        <group ref={front} position={[0, 0, GAP]}>
          <Screen palette={palette} screenshot={screenshot} />
        </group>
        <Server palette={palette} />
        <group ref={back} position={[0, 0, -GAP]}>
          <Database palette={palette} />
        </group>
        <Rods color={palette.rod} />
      </group>
    </>
  );
}

export default function Scene({ theme, screenshot, active, onReady, onFail }: SceneProps) {
  const palette = palettes[theme];
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Touch has no hover, so the object keeps its rest pose there.
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 13], fov: 19.5 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = palette.exposure;
      }}
      style={{ pointerEvents: "none" }}
    >
      <ContextWatch onFail={onFail} />
      <ExplodedApp palette={palette} screenshot={screenshot} pointer={pointer} onReady={onReady} />
    </Canvas>
  );
}
