import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { ValueLabel } from "./ValueLabel";
import { SoftHalo } from "./SoftHalo";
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
  dark = false,
}: {
  dark?: boolean;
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
  const height = 0.22 + value / 30,
    x = (index - (count - 1) / 2) * 0.72,
    z = buffer ? 1.5 : 0;
  const initial = useRef({ x, height });
  const animation = useRef({
    startX: x,
    startHeight: height,
    elapsed: duration,
  });
  const [hovered, setHovered] = useState(false);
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
      ease =
        progress * progress * progress * (progress * (progress * 6 - 15) + 10);
    const h = THREE.MathUtils.lerp(state.startHeight, height, ease),
      moving = Math.abs(state.startX - x) > 0.001;
    group.current.position.x = THREE.MathUtils.lerp(state.startX, x, ease);
    group.current.position.y = moving ? Math.sin(progress * Math.PI) * 0.12 : 0;
    group.current.position.z =
      z +
      (moving
        ? Math.sin(progress * Math.PI) * 0.55 * Math.sign(x - state.startX)
        : 0);
    mesh.current.scale.y = h;
    mesh.current.position.y = 0.12 + h / 2;
    if (label.current) label.current.position.y = 0.46 + h;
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
        castShadow
        receiveShadow
        ref={mesh}
        position={[0, 0.12 + initial.current.height / 2, 0]}
        scale={[0.56, initial.current.height, 0.66]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.18}
          roughness={0.22}
          clearcoat={0.7}
          clearcoatRoughness={0.22}
          emissive={color}
          emissiveIntensity={highlight || hovered ? 0.78 : 0.035}
          transparent={opacity < 1}
          opacity={opacity}
          depthWrite={opacity >= 0.99}
        />
      </mesh>
      {(highlight || hovered) && <SoftHalo color={color} />}
      <ValueLabel
        ref={label}
        value={value}
        dark={dark}
        position={[0, 0.46 + initial.current.height, 0]}
      />
    </group>
  );
}
