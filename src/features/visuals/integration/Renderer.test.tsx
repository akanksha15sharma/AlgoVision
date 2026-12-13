/** Actual R3F reconciliation and Three.js objects; only GPU drawing is substituted. */
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createRoot, extend } from "@react-three/fiber";
import * as THREE from "three";
import { MotionConfig, motion } from "../enhanced/motion";
import { Sculpture } from "../enhanced/AlgorithmScene";
import { generateFrames } from "../../algorithms/engine";
import type { SceneProps } from "../types";
extend({
  Group: THREE.Group,
  PlaneGeometry: THREE.PlaneGeometry,
  MeshBasicMaterial: THREE.MeshBasicMaterial,
  Sprite: THREE.Sprite,
  SpriteMaterial: THREE.SpriteMaterial,
  Mesh: THREE.Mesh,
  BoxGeometry: THREE.BoxGeometry,
  MeshStandardMaterial: THREE.MeshStandardMaterial,
  MeshPhysicalMaterial: THREE.MeshPhysicalMaterial,
  SphereGeometry: THREE.SphereGeometry,
  AmbientLight: THREE.AmbientLight,
  HemisphereLight: THREE.HemisphereLight,
  DirectionalLight: THREE.DirectionalLight,
  SpotLight: THREE.SpotLight,
  GridHelper: THREE.GridHelper,
  TorusGeometry: THREE.TorusGeometry,
  IcosahedronGeometry: THREE.IcosahedronGeometry,
  OctahedronGeometry: THREE.OctahedronGeometry,
});
const frames = generateFrames([64, 34, 78, 25, 52, 42], "Bubble Sort");
const props: SceneProps = {
  frame: frames[0],
  dark: false,
  reduceMotion: false,
  active: true,
  yaw: 0,
};
const roots: Array<ReturnType<typeof createRoot>> = [];
afterEach(async () => {
  cleanup();
  for (const root of roots.splice(0)) await act(async () => root.unmount());
  await new Promise((resolve) => setTimeout(resolve, 520));
});
async function scene() {
  const canvas = document.createElement("canvas");
  const gl = {
    domElement: canvas,
    render: vi.fn(),
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
  };
  const root = createRoot(canvas);
  roots.push(root);
  await root.configure({
    gl: gl as unknown as THREE.WebGLRenderer,
    frameloop: "never",
    size: { width: 640, height: 420, top: 0, left: 0 },
    camera: { position: [5.5, 5.2, 7.5], fov: 38 },
  });
  let store!: ReturnType<typeof root.render>;
  await act(async () => {
    store = root.render(<Sculpture {...props} />);
  });
  return {
    root,
    store,
    gl,
    group: store.getState().scene.children[0] as THREE.Group,
  };
}
it("moves real hero bars without changing value identity and gives them lit physical materials", async () => {
  const { root, group, store } = await scene();
  const bars = frames[0].ids.map((id) => group.getObjectByName(`item-${id}`)!);
  expect(bars).toHaveLength(6);
  const first = bars[0].children[0] as THREE.Mesh<
      THREE.BoxGeometry,
      THREE.MeshPhysicalMaterial
    >,
    height = first.scale.y;
  expect(first.material.clearcoat).toBeGreaterThan(0.5);
  expect(first.castShadow).toBe(true);
  const comparison = frames.find((f) => f.active.length === 2)!;
  await act(async () => {
    root.render(<Sculpture {...props} frame={comparison} />);
  });
  expect(first.material.color.getHexString()).toBe(
    new THREE.Color("#ffcc8a").getHexString(),
  );
  const swap = frames.find((f) => f.swaps === 1)!,
    slots = bars.map((bar) => bar.position.x);
  await act(async () => {
    root.render(<Sculpture {...props} frame={swap} />);
  });
  for (let i = 1; i <= 60; i++) store.getState().advance(i / 60);
  expect(group.getObjectByName("item-0")).toBe(bars[0]);
  expect(first.scale.y).toBeCloseTo(height, 5);
  expect(bars[0].position.x).toBeCloseTo(slots[swap.ids.indexOf(0)], 5);
});
it("rotates the actual scene with yaw input and applies reduced-motion updates immediately", async () => {
  const { root, group, store } = await scene();
  await act(async () => {
    root.render(<Sculpture {...props} yaw={1} />);
  });
  for (let i = 1; i <= 180; i++) store.getState().advance(i / 60);
  expect(group.rotation.y).toBeCloseTo(0.1, 2);
  await act(async () => {
    root.render(<Sculpture {...props} yaw={-1} reduceMotion />);
  });
  store.getState().advance(181 / 60);
  expect(group.rotation.y).toBeCloseTo(-0.9, 6);
});
it("runs the real Motion React renderer to its final state", async () => {
  render(
    <MotionConfig reducedMotion="always">
      <motion.div
        data-testid="motion-probe"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.05 }}
      >
        Motion is connected
      </motion.div>
    </MotionConfig>,
  );
  await waitFor(() =>
    expect(screen.getByTestId("motion-probe")).toHaveStyle({ opacity: "1" }),
  );
  expect(screen.getByTestId("motion-probe").style.transform).not.toContain(
    "24px",
  );
});

it("keeps the full 3D sculpture inside the portrait and desktop camera frustums", async () => {
  const { root, store } = await scene();
  const { SceneEnvironment } = await import("../enhanced/AlgorithmScene");
  for (const [width, height] of [
    [280, 350],
    [335, 350],
    [720, 420],
    [1200, 470],
  ]) {
    for (const yaw of [-1, 0, 1]) {
      await act(async () => {
        store.getState().setSize(width, height);
        root.render(
          <>
            <SceneEnvironment />
            <Sculpture {...props} yaw={yaw} reduceMotion />
          </>,
        );
      });
      store.getState().advance(1);
      const group = store.getState().scene.children[0];
      group.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(group);
      expect(box.isEmpty()).toBe(false);
      const camera = store.getState().camera;
      camera.updateMatrixWorld();
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z]) {
            const projected = new THREE.Vector3(x, y, z).project(camera);
            expect(Math.abs(projected.x)).toBeLessThan(1);
            expect(Math.abs(projected.y)).toBeLessThan(1);
            expect(Math.abs(projected.z)).toBeLessThan(1);
          }
    }
  }
});

it("reports context loss and removes the listener when the canvas content unmounts", async () => {
  const { root, gl } = await scene();
  const onContextLost = vi.fn();
  const { SceneEnvironment } = await import("../enhanced/AlgorithmScene");
  await act(async () => {
    root.render(<SceneEnvironment onContextLost={onContextLost} />);
  });
  const lost = new Event("webglcontextlost", { cancelable: true });
  gl.domElement.dispatchEvent(lost);
  expect(lost.defaultPrevented).toBe(true);
  expect(onContextLost).toHaveBeenCalledOnce();
  await act(async () => {
    root.render(null);
  });
  gl.domElement.dispatchEvent(
    new Event("webglcontextlost", { cancelable: true }),
  );
  expect(onContextLost).toHaveBeenCalledOnce();
});
