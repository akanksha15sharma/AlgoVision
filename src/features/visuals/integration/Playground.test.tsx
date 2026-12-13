/** Real R3F scene graph tests; drawing is substituted because no GPU is available. */
import { act } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { createRoot, extend } from "@react-three/fiber";
import * as THREE from "three";
import {
  PlaygroundSculpture,
  PlaygroundEnvironment,
  playgroundBounds,
} from "../enhanced/PlaygroundScene";
import {
  generateFrames,
  algorithms,
  type Frame,
} from "../../algorithms/engine";
import type { PlaygroundProps } from "../PlaygroundProps";
extend({
  Group: THREE.Group,
  Mesh: THREE.Mesh,
  BoxGeometry: THREE.BoxGeometry,
  MeshStandardMaterial: THREE.MeshStandardMaterial,
  MeshPhysicalMaterial: THREE.MeshPhysicalMaterial,
  SphereGeometry: THREE.SphereGeometry,
  AmbientLight: THREE.AmbientLight,
  HemisphereLight: THREE.HemisphereLight,
  DirectionalLight: THREE.DirectionalLight,
  SpotLight: THREE.SpotLight,
  MeshBasicMaterial: THREE.MeshBasicMaterial,
  PlaneGeometry: THREE.PlaneGeometry,
  GridHelper: THREE.GridHelper,
  Sprite: THREE.Sprite,
  SpriteMaterial: THREE.SpriteMaterial,
});
const roots: Array<ReturnType<typeof createRoot>> = [];
afterEach(async () => {
  for (const root of roots.splice(0)) await act(async () => root.unmount());
  await new Promise((resolve) => setTimeout(resolve, 520));
});
async function scene(frame: Frame) {
  const canvas = document.createElement("canvas"),
    gl = {
      domElement: canvas,
      render: vi.fn(),
      setSize: vi.fn(),
      setPixelRatio: vi.fn(),
    },
    root = createRoot(canvas);
  roots.push(root);
  await root.configure({
    gl: gl as unknown as THREE.WebGLRenderer,
    frameloop: "never",
    size: { width: 640, height: 360, top: 0, left: 0 },
  });
  const props: PlaygroundProps = {
    frame,
    dark: false,
    reduceMotion: false,
    active: true,
    yaw: -0.25,
    zoom: 1,
    duration: 0.3,
    onContextLost: vi.fn(),
  };
  let store!: ReturnType<typeof root.render>;
  await act(async () => {
    store = root.render(<PlaygroundSculpture {...props} />);
  });
  return { root, store, props };
}
it.each(algorithms)(
  "%s preserves bar objects and value heights while frames change",
  async (algorithm) => {
    const frames = generateFrames([3, 1, 2, 1], algorithm, 2),
      { root, store, props } = await scene(frames[0]);
    const original = new Map(
      frames[0].ids.map((id) => [
        id,
        store.getState().scene.getObjectByName(`item-${id}`)!,
      ]),
    );
    const slots = frames[0].ids.map((id) => original.get(id)!.position.x);
    const heights = new Map(
      [...original].map(([id, group]) => [id, group.children[0].scale.y]),
    );
    const move = frames.find((f) =>
      f.ids.some((id, i) => id !== frames[0].ids[i]),
    );
    if (move) {
      await act(async () => {
        root.render(<PlaygroundSculpture {...props} frame={move} />);
      });
      store.getState().advance(0.05);
      const id = move.ids.find((id, i) => id !== frames[0].ids[i])!,
        group = original.get(id)!,
        target = slots[move.ids.indexOf(id)];
      expect(group.position.x).not.toBeCloseTo(target, 5);
      for (let i = 1; i <= 30; i++) store.getState().advance(0.05 + i / 60);
      for (const [id, object] of original) {
        expect(store.getState().scene.getObjectByName(`item-${id}`)).toBe(
          object,
        );
        expect(object.position.x).toBeCloseTo(slots[move.ids.indexOf(id)], 5);
        expect(object.children[0].scale.y).toBeCloseTo(heights.get(id)!, 5);
      }
    }
    const final = frames.at(-1)!;
    await act(async () => {
      root.render(
        <PlaygroundSculpture {...props} frame={final} reduceMotion />,
      );
    });
    store.getState().advance(1);
    for (const [id, object] of original) {
      expect(object.position.x).toBeCloseTo(slots[final.ids.indexOf(id)], 5);
      expect(object.children[0].scale.y).toBeCloseTo(heights.get(id)!, 5);
    }
    const settled = store
      .getState()
      .scene.getObjectByName(`item-${final.ids[final.sorted[0]]}`)!;
    const material = (
      settled.children[0] as THREE.Mesh<
        THREE.BoxGeometry,
        THREE.MeshStandardMaterial
      >
    ).material;
    expect(material.emissiveIntensity).toBeGreaterThan(0.4);
    expect(material.color.getHexString()).toBe(
      new THREE.Color("#72e0bd").getHexString(),
    );
  },
);
it("renders a separate merge buffer and removes it when the range commits", async () => {
  const frames = generateFrames([4, 1, 3, 2], "Merge Sort"),
    { root, store, props } = await scene(frames[0]);
  const bufferIndex = frames.findIndex((f) => f.buffer?.items.length === 2),
    buffer = frames[bufferIndex];
  await act(async () => {
    root.render(<PlaygroundSculpture {...props} frame={buffer} />);
  });
  for (const item of buffer.buffer!.items) {
    expect(
      store.getState().scene.getObjectByName(`buffer-${item.id}`),
    ).toBeDefined();
    expect(
      store.getState().scene.getObjectByName(`item-${item.id}`),
    ).toBeDefined();
  }
  const commit = frames
    .slice(bufferIndex)
    .find((f) => f.operation === "commit")!;
  await act(async () => {
    root.render(<PlaygroundSculpture {...props} frame={commit} />);
  });
  for (const item of buffer.buffer!.items)
    expect(
      store.getState().scene.getObjectByName(`buffer-${item.id}`),
    ).toBeUndefined();
});
it("fits 3–24 bars and the merge buffer in portrait and landscape at default zoom", async () => {
  const { root, store, props } = await scene(
    generateFrames([3, 2, 1], "Merge Sort")[0],
  );
  for (const count of [3, 12, 24]) {
    const frame = generateFrames(
      Array.from({ length: count }, (_, i) => 100 - i),
      "Merge Sort",
    ).find((f) => f.buffer?.items.length === count)!;
    for (const [width, height] of [
      [280, 310],
      [640, 365],
    ])
      for (const yaw of [-Math.PI, -0.25, Math.PI / 2]) {
        await act(async () => {
          store.getState().setSize(width, height);
          root.render(
            <>
              <PlaygroundEnvironment
                count={count}
                zoom={1}
                yaw={yaw}
                reduceMotion
                onContextLost={props.onContextLost}
              />
              <PlaygroundSculpture
                {...props}
                frame={frame}
                yaw={yaw}
                reduceMotion
              />
            </>,
          );
        });
        store.getState().advance(2);
        const group = store.getState().scene.children[0];
        group.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(group),
          camera = store.getState().camera;
        camera.updateMatrixWorld();
        for (const x of [box.min.x, box.max.x])
          for (const y of [box.min.y, box.max.y])
            for (const z of [box.min.z, box.max.z]) {
              const p = new THREE.Vector3(x, y, z).project(camera);
              expect(Math.abs(p.x)).toBeLessThan(1);
              expect(Math.abs(p.y)).toBeLessThan(1);
            }
      }
  }
});
it("orbits the actual perspective camera and changes its distance when zooming", async () => {
  const { root, store, props } = await scene(
    generateFrames([3, 2, 1], "Bubble Sort")[0],
  );
  const view = async (yaw: number, zoom: number) => {
    await act(async () => {
      root.render(
        <>
          <PlaygroundEnvironment
            count={3}
            zoom={zoom}
            yaw={yaw}
            reduceMotion
            onContextLost={props.onContextLost}
          />
          <PlaygroundSculpture {...props} />
        </>,
      );
    });
  };
  await view(0, 1);
  const camera = store.getState().camera;
  expect(camera.position.x).toBeCloseTo(0, 5);
  await view(Math.PI / 2, 1);
  expect(camera.position.x).toBeGreaterThan(0);
  expect(camera.position.z).toBeCloseTo(
    playgroundBounds(3).getCenter(new THREE.Vector3()).z,
    5,
  );
  const before = camera.position.clone();
  await view(Math.PI / 2, 1.5);
  expect(camera.position.x).toBeLessThan(before.x);
});
it("uses tighter framing than the previous spherical envelope for a wide array", async () => {
  const frame = generateFrames(
      [64, 34, 25, 12, 82, 47, 58, 19, 73, 42, 91, 31],
      "Bubble Sort",
    )[0],
    { root, store, props } = await scene(frame);
  await act(async () => {
    store.getState().setSize(960, 500);
    root.render(
      <>
        <PlaygroundEnvironment
          count={12}
          yaw={-0.25}
          zoom={1}
          reduceMotion
          onContextLost={props.onContextLost}
        />
        <PlaygroundSculpture {...props} />
      </>,
    );
  });
  const group = store.getState().scene.children[0];
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group),
    camera = store.getState().camera as THREE.PerspectiveCamera;
  const projectedWidth = () => {
    camera.updateMatrixWorld();
    const xs = [];
    for (const x of [box.min.x, box.max.x])
      for (const y of [box.min.y, box.max.y])
        for (const z of [box.min.z, box.max.z])
          xs.push(new THREE.Vector3(x, y, z).project(camera).x);
    return Math.max(...xs) - Math.min(...xs);
  };
  const fittedWidth = projectedWidth(),
    radius = Math.hypot((12 * 0.72) / 2 + 0.5, 2.5);
  const { fitPerspectiveBounds } = await import("../enhanced/camera");
  fitPerspectiveBounds(
    camera,
    960 / 500,
    new THREE.Box3(
      new THREE.Vector3(-radius, -0.2, -radius),
      new THREE.Vector3(radius, 3.8, radius),
    ),
    1,
    new THREE.Vector3(Math.sin(-0.25) * 9.3, 5.2, Math.cos(-0.25) * 9.3),
  );
  expect(fittedWidth / projectedWidth()).toBeGreaterThan(1.2);
});
it("configures one soft shadow light with bounded resolution and supporting studio lights", async () => {
  const { root, store } = await scene(
    generateFrames([3, 2, 1], "Bubble Sort")[0],
  );
  const { StudioLighting } = await import("../enhanced/StudioLighting");
  await act(async () => {
    root.render(<StudioLighting dark width={18} />);
  });
  const sceneGraph = store.getState().scene,
    key = sceneGraph.getObjectByName("studio-key") as THREE.DirectionalLight;
  expect(key.castShadow).toBe(true);
  expect(key.shadow.mapSize.x).toBe(1024);
  expect(key.shadow.mapSize.y).toBe(1024);
  expect(sceneGraph.getObjectByName("studio-fill")).toBeInstanceOf(
    THREE.DirectionalLight,
  );
  expect(sceneGraph.getObjectByName("studio-rim")).toBeInstanceOf(
    THREE.SpotLight,
  );
});
