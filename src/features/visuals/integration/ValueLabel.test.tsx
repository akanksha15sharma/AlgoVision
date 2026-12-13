import { afterEach, beforeEach, expect, it, vi } from "vitest";
import * as THREE from "three";
import { createValueTexture } from "../enhanced/ValueLabel";
const context = {
  beginPath: vi.fn(),
  roundRect: vi.fn(),
  rect: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  fillText: vi.fn(),
  font: "",
  textAlign: "",
  textBaseline: "",
  fillStyle: "",
  lineWidth: 0,
  strokeStyle: "",
};
beforeEach(() => {
  vi.stubGlobal("CanvasRenderingContext2D", class {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  context.fillText.mockClear();
});
it.each([true, false])(
  "creates a high-resolution value badge with a contrasting background in dark=%s",
  (dark) => {
    const texture = createValueTexture(100, dark)!;
    expect(texture).toBeInstanceOf(THREE.CanvasTexture);
    expect(texture.image.width).toBe(192);
    expect(texture.image.height).toBe(112);
    expect(texture.colorSpace).toBe(THREE.SRGBColorSpace);
    expect(context.fillText).toHaveBeenCalledWith("100", 96, 58);
    expect(context.font).toBe("700 58px sans-serif");
    expect(context.fillStyle).toBe(dark ? "#f4f8ff" : "#18334c");
    texture.dispose();
  },
);
