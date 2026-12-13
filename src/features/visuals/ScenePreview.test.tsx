import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AppearanceProvider, useAppearance } from "../../lib/appearance";
import { ScenePreview } from "./ScenePreview";

// Renderer mechanics are tested separately with real Three/R3F objects.
// This substitute isolates visibility, capability probing, and recovery behavior.
vi.mock("@scene-renderer", () => ({
  default: ({ onContextLost }: { onContextLost?: () => void }) => (
    <div data-testid="webgl-renderer">
      <button onClick={onContextLost}>Lose graphics context</button>
    </div>
  ),
}));
let intersect: (visible: boolean) => void;
const loseContext = vi.fn();
beforeEach(() => {
  useAppearance.setState({ theme: "light", effects: true });
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.stubGlobal("WebGL2RenderingContext", class {});
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        intersect = (visible) =>
          callback(
            [{ isIntersecting: visible } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    getExtension: () => ({ loseContext }),
  } as unknown as WebGL2RenderingContext);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  loseContext.mockClear();
});
function preview() {
  return render(
    <AppearanceProvider>
      <ScenePreview />
    </AppearanceProvider>,
  );
}
async function show() {
  await act(async () => intersect(true));
  return screen.findByTestId("webgl-renderer");
}

it("probes WebGL once and remounts the renderer after it returns onscreen", async () => {
  preview();
  await show();
  expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledTimes(1);
  expect(loseContext).toHaveBeenCalledOnce();
  act(() => intersect(false));
  expect(screen.queryByTestId("webgl-renderer")).not.toBeInTheDocument();
  await show();
  expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledTimes(1);
});
it("recovers to the dimensional fallback after context loss without breaking controls", async () => {
  const { container } = preview();
  await show();
  fireEvent.click(
    screen.getByRole("button", { name: "Lose graphics context" }),
  );
  await waitFor(() =>
    expect(screen.queryByTestId("webgl-renderer")).not.toBeInTheDocument(),
  );
  expect(container.querySelector(".dimensional-scene")).toBeInTheDocument();
  fireEvent.click(
    screen.getByRole("button", { name: "Step 3D demonstration" }),
  );
  expect(screen.getByRole("img")).toHaveAccessibleName(/Compare 64 and 34/);
});
it("waits for a hidden page to become active before creating a WebGL context", async () => {
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  preview();
  await act(async () => intersect(true));
  expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
  hidden.mockReturnValue(false);
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(await screen.findByTestId("webgl-renderer")).toBeInTheDocument();
  expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledOnce();
});
