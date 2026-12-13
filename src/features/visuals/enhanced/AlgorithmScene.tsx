import { useEffect, useLayoutEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneProps } from "../types";
import { fitSculptureCamera } from "./camera";
function Column({
  value,
  index,
  color,
  reduceMotion,
}: {
  value: number;
  index: number;
  color: string;
  reduceMotion: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const invalidate = useThree((s) => s.invalidate);
  const height = 0.35 + value / 34;
  const initialHeight = useRef(height);
  useEffect(() => invalidate(), [height, color, invalidate]);
  useFrame((_, delta) => {
    if (!mesh.current) return;
    const next = reduceMotion
      ? height
      : THREE.MathUtils.damp(
          mesh.current.scale.y,
          height,
          9,
          Math.min(delta, 0.05),
        );
    mesh.current.scale.y = next;
    mesh.current.position.y = 0.18 + next / 2;
    if (Math.abs(next - height) > 0.001) invalidate();
  });
  return (
    <mesh
      ref={mesh}
      position={[(index - 2.5) * 0.72, 0.18 + initialHeight.current / 2, 0]}
      scale={[0.5, initialHeight.current, 0.64]}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} metalness={0.23} roughness={0.25} />
    </mesh>
  );
}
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
  });
  return (
    <group ref={root} rotation={[0, -0.4, 0]}>
      <mesh position={[0, -0.08, 0]}>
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
        <Column
          key={i}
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
                  ][i % 6]
          }
        />
      ))}
      <mesh position={[2.5, 2.9, -1.6]} rotation={[0.5, 0.3, 0.8]}>
        <torusGeometry args={[0.68, 0.035, 8, 64]} />
        <meshStandardMaterial
          color="#72daca"
          metalness={0.45}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[-2.5, 2, -0.7]}>
        <icosahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color="#ffbc99"
          metalness={0.15}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[1.9, 0.8, 1.5]} rotation={[0.4, 0.6, 0.3]}>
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
  const { camera, size, gl, invalidate } = useThree();
  useLayoutEffect(() => {
    if (
      camera instanceof THREE.PerspectiveCamera &&
      size.width > 0 &&
      size.height > 0
    ) {
      fitSculptureCamera(camera, size.width / size.height);
      invalidate();
    }
  }, [camera, size.width, size.height, invalidate]);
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
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [5.5, 5.2, 7.5], fov: 38 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <SceneEnvironment onContextLost={props.onContextLost} />
      <ambientLight intensity={props.dark ? 0.7 : 1.2} />
      <directionalLight position={[3, 7, 4]} intensity={3} />
      <pointLight position={[-4, 3, 2]} color="#aaa5ff" intensity={14} />
      {props.active && <Sculpture {...props} />}
    </Canvas>
  );
}
