import { useEffect, useLayoutEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneProps } from "../types";
import { AnimatedBar } from "./AnimatedBar";
import { StudioLighting } from "./StudioLighting";
import { fitSculptureCamera } from "./camera";
export function Sculpture({ frame, dark, reduceMotion, yaw }: SceneProps) {
  const root = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [yaw, frame, dark, invalidate]);
  useFrame((_, delta) => {
    if (!root.current) return;
    const target = -0.4 + yaw * 0.5;
    root.current.rotation.y = reduceMotion
      ? target
      : THREE.MathUtils.damp(
          root.current.rotation.y,
          target,
          6,
          Math.min(delta, 0.05),
        );
    if (Math.abs(root.current.rotation.y - target) > 0.001) invalidate();
  }, -1);
  return (
    <group ref={root} name="hero-sculpture" rotation={[0, -0.4, 0]}>
      <mesh receiveShadow position={[0, -0.08, 0]}>
        <boxGeometry args={[5.4, 0.28, 2.9]} />
        <meshStandardMaterial
          color={dark ? "#222f49" : "#e8effa"}
          metalness={0.25}
          roughness={0.3}
        />
      </mesh>
      <gridHelper
        args={[
          5,
          10,
          dark ? "#455577" : "#c2cfe1",
          dark ? "#34415a" : "#d6dfed",
        ]}
        position={[0, 0.065, 0]}
        scale={[1, 1, 0.5]}
      />
      {frame.values.map((v, i) => (
        <AnimatedBar
          key={frame.ids[i]}
          id={frame.ids[i]}
          count={frame.values.length}
          dark={dark}
          duration={0.27}
          highlight={frame.active.includes(i) || frame.sorted.includes(i)}
          value={v}
          index={i}
          reduceMotion={reduceMotion}
          color={
            frame.active.includes(i)
              ? "#ffcc8a"
              : frame.sorted.includes(i)
                ? "#67dec7"
                : [
                    "#aaa3ff",
                    "#8986ea",
                    "#7775d8",
                    "#b0aaff",
                    "#8b8de8",
                    "#626fc1",
                  ][frame.ids[i] % 6]
          }
        />
      ))}
      <group position={[2.5, 2.9, -1.6]} rotation={[0.5, 0.3, 0.8]}>
        <mesh castShadow>
          <torusGeometry args={[0.68, 0.045, 12, 72]} />
          <meshPhysicalMaterial
            color="#72daca"
            metalness={0.3}
            roughness={0.2}
            clearcoat={1}
            emissive="#53cdb0"
            emissiveIntensity={0.14}
          />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh
            key={i}
            castShadow
            position={[
              Math.cos((i * Math.PI) / 3) * 0.68,
              Math.sin((i * Math.PI) / 3) * 0.68,
              0,
            ]}
          >
            <sphereGeometry args={[0.095, 16, 12]} />
            <meshPhysicalMaterial
              color={i % 2 ? "#b5a8f4" : "#c0ffe5"}
              roughness={0.2}
              metalness={0.2}
              clearcoat={1}
            />
          </mesh>
        ))}
      </group>
      <mesh castShadow position={[-2.5, 2, -0.7]}>
        <icosahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color="#ffbc99"
          metalness={0.15}
          roughness={0.3}
        />
      </mesh>
      <mesh castShadow position={[1.9, 0.8, 1.5]} rotation={[0.4, 0.6, 0.3]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial
          color="#8d89e8"
          metalness={0.35}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}
export function SceneEnvironment({
  onContextLost,
}: {
  onContextLost?: () => void;
}) {
  const { camera, size, gl, invalidate, scene } = useThree();
  const lastRotation = useRef<number | null>(null);
  const fit = () => {
    const sculpture = scene.getObjectByName("hero-sculpture");
    if (
      !(camera instanceof THREE.PerspectiveCamera) ||
      size.width <= 0 ||
      size.height <= 0
    )
      return;
    let bounds: THREE.Box3 | undefined;
    if (sculpture) {
      sculpture.updateMatrixWorld(true);
      bounds = new THREE.Box3().setFromObject(sculpture);
      lastRotation.current = sculpture.rotation.y;
    }
    fitSculptureCamera(camera, size.width / size.height, bounds);
  };
  useLayoutEffect(() => {
    if (
      camera instanceof THREE.PerspectiveCamera &&
      size.width > 0 &&
      size.height > 0
    ) {
      fit();
      invalidate();
    }
  }, [camera, size.width, size.height, invalidate]);
  useFrame(() => {
    const sculpture = scene.getObjectByName("hero-sculpture");
    if (
      sculpture &&
      Math.abs(sculpture.rotation.y - (lastRotation.current ?? Infinity)) >
        0.0001
    )
      fit();
  });
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event: Event) => {
      event.preventDefault();
      onContextLost?.();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onContextLost]);
  return null;
}
export default function AlgorithmScene(props: SceneProps) {
  // Demand rendering only: the scene sleeps when stable and when offscreen.
  return (
    <Canvas
      shadows="soft"
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [5.5, 5.2, 7.5], fov: 38 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <SceneEnvironment onContextLost={props.onContextLost} />
      <StudioLighting dark={props.dark} />
      {props.active && <Sculpture {...props} />}
    </Canvas>
  );
}
