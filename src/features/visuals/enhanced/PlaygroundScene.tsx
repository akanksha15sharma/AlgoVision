import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { PlaygroundProps } from "../PlaygroundProps";
import { barColors, barState } from "../barState";
import { AnimatedBar } from "./AnimatedBar";
import { StudioLighting } from "./StudioLighting";
import { fitPerspectiveBounds } from "./camera";

export function playgroundBounds(count: number) {
  const halfWidth = Math.max(2, (count * 0.72) / 2 + 0.5);
  return new THREE.Box3(
    new THREE.Vector3(-halfWidth, -0.2, -1.4),
    new THREE.Vector3(halfWidth, 4.25, 2.4),
  );
}
export function PlaygroundEnvironment({
  count,
  zoom,
  yaw,
  reduceMotion,
  onContextLost,
}: {
  count: number;
  zoom: number;
  yaw: number;
  reduceMotion: boolean;
  onContextLost: () => void;
}) {
  const { camera, size, gl, invalidate } = useThree();
  const bounds = useMemo(() => playgroundBounds(count), [count]);
  const current = useRef({ yaw, zoom });
  const fit = () => {
    if (
      camera instanceof THREE.PerspectiveCamera &&
      size.width > 0 &&
      size.height > 0
    )
      fitPerspectiveBounds(
        camera,
        size.width / size.height,
        bounds,
        current.current.zoom,
        new THREE.Vector3(
          Math.sin(current.current.yaw) * 9.3,
          5.2,
          Math.cos(current.current.yaw) * 9.3,
        ),
      );
  };
  useLayoutEffect(() => {
    if (reduceMotion) current.current = { yaw, zoom };
    fit();
    invalidate();
  }, [
    camera,
    size.width,
    size.height,
    bounds,
    zoom,
    yaw,
    reduceMotion,
    invalidate,
  ]);
  useFrame((_, delta) => {
    const rotation = Math.atan2(
      Math.sin(yaw - current.current.yaw),
      Math.cos(yaw - current.current.yaw),
    );
    if (
      Math.abs(rotation) < 0.0001 &&
      Math.abs(zoom - current.current.zoom) < 0.0001
    )
      return;
    const alpha = reduceMotion ? 1 : 1 - Math.exp(-12 * Math.min(delta, 0.05));
    current.current.yaw += rotation * alpha;
    current.current.zoom = THREE.MathUtils.lerp(
      current.current.zoom,
      zoom,
      alpha,
    );
    fit();
    invalidate();
  });
  useEffect(() => {
    const lost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => gl.domElement.removeEventListener("webglcontextlost", lost);
  }, [gl, onContextLost]);
  return null;
}
export function PlaygroundSculpture({
  frame,
  dark,
  reduceMotion,
  duration,
}: PlaygroundProps) {
  const count = frame.values.length,
    width = Math.max(4, count * 0.72 + 0.7);
  return (
    <group>
      <mesh receiveShadow position={[0, -0.04, 0.4]}>
        <boxGeometry args={[width, 0.15, 3.4]} />
        <meshStandardMaterial
          color={dark ? "#24334b" : "#d4dfea"}
          metalness={0.2}
          roughness={0.4}
        />
      </mesh>
      <gridHelper
        args={[
          width,
          Math.max(count, 4),
          dark ? "#4c5e78" : "#afbecd",
          dark ? "#35465f" : "#c3cfdb",
        ]}
        position={[0, 0.04, 0.4]}
        scale={[1, 1, 3.4 / width]}
      />
      {frame.values.map((value, index) => {
        const state = barState(frame, index);
        return (
          <AnimatedBar
            key={frame.ids[index]}
            id={frame.ids[index]}
            value={value}
            index={index}
            count={count}
            color={barColors[state]}
            highlight={
              state === "comparing" || state === "pivot" || state === "sorted"
            }
            opacity={state === "excluded" ? 0.25 : 1}
            reduceMotion={reduceMotion}
            duration={duration}
            dark={dark}
          />
        );
      })}
      {frame.buffer?.items.map((item, i) => (
        <AnimatedBar
          key={`buffer-${item.id}`}
          id={item.id}
          value={item.value}
          index={frame.buffer!.start + i}
          count={count}
          color="#71d6c0"
          highlight
          buffer
          opacity={0.65}
          reduceMotion={reduceMotion}
          duration={duration}
          dark={dark}
        />
      ))}
    </group>
  );
}
export default function PlaygroundScene(props: PlaygroundProps) {
  return (
    <Canvas
      shadows="soft"
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [5.5, 5.2, 7.5], fov: 38 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <PlaygroundEnvironment
        count={props.frame.values.length}
        zoom={props.zoom}
        yaw={props.yaw}
        reduceMotion={props.reduceMotion}
        onContextLost={props.onContextLost}
      />
      <StudioLighting
        dark={props.dark}
        width={props.frame.values.length * 0.72 + 1}
      />
      <PlaygroundSculpture {...props} />
    </Canvas>
  );
}
