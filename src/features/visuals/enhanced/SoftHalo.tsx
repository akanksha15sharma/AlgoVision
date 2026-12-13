import { useEffect, useMemo } from "react";
import * as THREE from "three";
export function SoftHalo({ color }: { color: string }) {
  const map = useMemo(() => {
    const size = 32,
      data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const distance = Math.hypot(
            (x - size / 2) / (size / 2),
            (y - size / 2) / (size / 2),
          ),
          offset = (y * size + x) * 4;
        data[offset] = data[offset + 1] = data[offset + 2] = 255;
        data[offset + 3] = Math.round(
          Math.pow(Math.max(0, 1 - distance), 2) * 200,
        );
      }
    const texture = new THREE.DataTexture(data, size, size);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={[0, 0.079, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.5, 1.65]} />
      <meshBasicMaterial
        color={color}
        map={map}
        transparent
        opacity={0.6}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}
