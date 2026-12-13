import { Box3, Matrix4, PerspectiveCamera, Vector3 } from "three";

// Include the full sculpture and its satellites across the allowed drag range.
const designBounds = new Box3(
  new Vector3(-3.1, -0.3, -2.4),
  new Vector3(3.3, 3.7, 1.8),
);
export const SCULPTURE_BOUNDS = new Box3();
for (let i = 0; i <= 20; i++)
  SCULPTURE_BOUNDS.union(
    designBounds
      .clone()
      .applyMatrix4(new Matrix4().makeRotationY(-0.9 + i * 0.05)),
  );

/** Fit a perspective frustum in both axes, including tall portrait viewports. */
export function fitSculptureCamera(
  camera: PerspectiveCamera,
  aspect: number,
  bounds = SCULPTURE_BOUNDS,
) {
  fitPerspectiveBounds(camera, aspect, bounds, 1, new Vector3(3.6, 3.4, 8));
}
export function fitPerspectiveBounds(
  camera: PerspectiveCamera,
  aspect: number,
  bounds: Box3,
  zoom = 1,
  viewDirection?: Vector3,
) {
  const center = bounds.getCenter(new Vector3());
  const direction = (viewDirection ?? new Vector3(5.5, 5.2, 7.5))
    .clone()
    .normalize();
  camera.aspect = Math.max(aspect, 0.1);
  camera.position.copy(center).add(direction);
  camera.lookAt(center);
  const inverseRotation = camera.quaternion.clone().invert();
  const tangentY = Math.tan((camera.fov * Math.PI) / 360),
    tangentX = tangentY * camera.aspect;
  let distance = 1;
  for (const x of [bounds.min.x, bounds.max.x])
    for (const y of [bounds.min.y, bounds.max.y])
      for (const z of [bounds.min.z, bounds.max.z]) {
        const local = new Vector3(x, y, z)
          .sub(center)
          .applyQuaternion(inverseRotation);
        distance = Math.max(
          distance,
          (Math.abs(local.x) * 1.07) / tangentX + local.z,
          (Math.abs(local.y) * 1.07) / tangentY + local.z,
        );
      }
  camera.position
    .copy(center)
    .addScaledVector(direction, distance / Math.max(0.4, zoom));
  camera.near = 0.1;
  camera.far = distance + bounds.getSize(new Vector3()).length() * 2;
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
