import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { PlaygroundProps } from "../PlaygroundProps";
import { barColors, barState } from "../barState";
import { fitPerspectiveBounds } from "./camera";

function valueTexture(value: number, labelColor: string) {
  if (typeof CanvasRenderingContext2D === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.font = "600 42px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = labelColor;
  context.fillText(String(value), 64, 32);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
export function AnimatedBar({
  id,
  value,
  index,
  count,
  color,
  highlight,
  opacity = 1,
  buffer = false,
  reduceMotion,
  duration,
  labelColor = "#dfe9f3",
}: {
  labelColor?: string;
  id: number;
  value: number;
  index: number;
  count: number;
  color: string;
  highlight: boolean;
  opacity?: number;
  buffer?: boolean;
  reduceMotion: boolean;
  duration: number;
}) {
  const group = useRef<THREE.Group>(null),
    mesh = useRef<THREE.Mesh>(null),
    label = useRef<THREE.Sprite>(null),
    invalidate = useThree((s) => s.invalidate);
  const height = 0.2 + value / 34,
    x = (index - (count - 1) / 2) * 0.72,
    z = buffer ? 1.5 : 0;
  const initial = useRef({ x, height });
  const animation = useRef({
    startX: x,
    startHeight: height,
    elapsed: duration,
  });
  const [hovered, setHovered] = useState(false);
  const texture = useMemo(
    () => valueTexture(value, labelColor),
    [value, labelColor],
  );
  useEffect(() => () => texture?.dispose(), [texture]);
  useLayoutEffect(() => {
    if (!group.current || !mesh.current) return;
    animation.current = {
      startX: group.current.position.x,
      startHeight: mesh.current.scale.y,
      elapsed: 0,
    };
    invalidate();
  }, [x, height, duration, reduceMotion, invalidate]);
  useEffect(
    () => invalidate(),
    [color, highlight, hovered, opacity, invalidate],
  );
  useFrame((_, delta) => {
    if (!group.current || !mesh.current) return;
    const state = animation.current;
    state.elapsed += Math.min(delta, 0.05);
    const progress = reduceMotion
        ? 1
        : Math.min(1, state.elapsed / Math.max(duration, 0.001)),
      ease = progress * progress * (3 - 2 * progress);
    const h = THREE.MathUtils.lerp(state.startHeight, height, ease),
      moving = Math.abs(state.startX - x) > 0.001;
    group.current.position.x = THREE.MathUtils.lerp(state.startX, x, ease);
    group.current.position.z =
      z +
      (moving
        ? Math.sin(progress * Math.PI) * 0.55 * Math.sign(x - state.startX)
        : 0);
    mesh.current.scale.y = h;
    mesh.current.position.y = 0.12 + h / 2;
    if (label.current) label.current.position.y = 0.38 + h;
    if (progress < 1) invalidate();
  });
  return (
    <group
      ref={group}
      name={`${buffer ? "buffer" : "item"}-${id}`}
      userData={{ id, value, index, buffer }}
      position={[initial.current.x, 0, z]}
    >
      <mesh
        ref={mesh}
        position={[0, 0.12 + initial.current.height / 2, 0]}
        scale={[0.5, initial.current.height, 0.62]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={color}
          metalness={0.25}
          roughness={0.28}
          emissive={color}
          emissiveIntensity={highlight || hovered ? 0.42 : 0.025}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      {(highlight || hovered) && (
        <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.85, 0.95]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.2}
            depthWrite={false}
          />
        </mesh>
      )}
      {texture && (
        <sprite
          ref={label}
          position={[0, 0.38 + initial.current.height, 0]}
          scale={[0.58, 0.29, 1]}
        >
          <spriteMaterial map={texture} transparent depthWrite={false} />
        </sprite>
      )}
    </group>
  );
}
export function playgroundBounds(count: number) {
  const radius = Math.hypot(Math.max(2, (count * 0.72) / 2 + 0.5), 2.5);
  return new THREE.Box3(
    new THREE.Vector3(-radius, -0.2, -radius),
    new THREE.Vector3(radius, 3.8, radius),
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
      <mesh position={[0, -0.04, 0.4]}>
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
            labelColor={dark ? "#dfe9f3" : "#293850"}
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
          labelColor={dark ? "#dfe9f3" : "#293850"}
        />
      ))}
    </group>
  );
}
export default function PlaygroundScene(props: PlaygroundProps) {
  return (
    <Canvas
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
      <ambientLight intensity={props.dark ? 0.9 : 1.3} />
      <directionalLight position={[3, 8, 5]} intensity={2.7} />
      <pointLight position={[-4, 4, 2]} color="#afa7ff" intensity={10} />
      <PlaygroundSculpture {...props} />
    </Canvas>
  );
}
