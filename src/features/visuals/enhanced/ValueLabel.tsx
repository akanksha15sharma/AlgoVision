import { forwardRef, useEffect, useMemo } from "react";
import * as THREE from "three";
export function createValueTexture(value: number, dark: boolean) {
  if (typeof CanvasRenderingContext2D === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 112;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.beginPath();
  if (typeof context.roundRect === "function")
    context.roundRect(5, 5, 182, 102, 24);
  else context.rect(5, 5, 182, 102);
  context.fillStyle = dark ? "#15283f" : "#ffffff";
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = dark ? "#6c84a6" : "#becedc";
  context.stroke();
  context.font = "700 58px sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = dark ? "#f4f8ff" : "#18334c";
  context.fillText(String(value), 96, 58);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
export const ValueLabel = forwardRef<
  THREE.Sprite,
  { value: number; dark: boolean; position: [number, number, number] }
>(({ value, dark, position }, ref) => {
  const texture = useMemo(() => createValueTexture(value, dark), [value, dark]);
  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;
  return (
    <sprite
      ref={ref}
      name={`value-label-${value}`}
      position={position}
      scale={[0.72, 0.42, 1]}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
});
ValueLabel.displayName = "ValueLabel";
