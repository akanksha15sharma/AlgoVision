import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AppearanceProvider, useAppearance } from "../../lib/appearance";
import { InteractiveBackdrop } from "./InteractiveBackdrop";
let paint: FrameRequestCallback;
const cancel = vi.fn(),
  disconnect = vi.fn();
beforeEach(() => {
  useAppearance.setState({ theme: "light", effects: true });
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query === "(pointer: fine)",
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      paint = callback;
      return 17;
    }),
  );
  vi.stubGlobal("cancelAnimationFrame", cancel);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe() {
        this.callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      disconnect() {
        disconnect();
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  cancel.mockClear();
  disconnect.mockClear();
});
function backdrop() {
  const result = render(
    <AppearanceProvider>
      <section>
        <InteractiveBackdrop />
      </section>
    </AppearanceProvider>,
  );
  const node = result.container.querySelector(
    ".interactive-backdrop",
  ) as HTMLDivElement;
  vi.spyOn(node, "getBoundingClientRect").mockReturnValue({
    left: 0,
    top: 0,
    width: 400,
    height: 200,
    right: 400,
    bottom: 200,
    x: 0,
    y: 0,
    toJSON() {},
  });
  return { ...result, node, parent: node.parentElement! };
}
it("coalesces pointer movements into a single frame and releases listeners on unmount", () => {
  const { node, parent, unmount } = backdrop();
  fireEvent(
    parent,
    new MouseEvent("pointermove", { clientX: 100, clientY: 50, bubbles: true }),
  );
  fireEvent(
    parent,
    new MouseEvent("pointermove", {
      clientX: 300,
      clientY: 150,
      bubbles: true,
    }),
  );
  expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  act(() => paint(0));
  expect(node.style.getPropertyValue("--ambient-x")).toBe("13px");
  expect(node.style.getPropertyValue("--ambient-y")).toBe("9.5px");
  fireEvent(
    parent,
    new MouseEvent("pointermove", {
      clientX: 200,
      clientY: 100,
      bubbles: true,
    }),
  );
  unmount();
  expect(cancel).toHaveBeenCalledWith(17);
  expect(disconnect).toHaveBeenCalled();
});
it("does not track the pointer when effects are disabled", () => {
  useAppearance.setState({ effects: false });
  const { node, parent } = backdrop();
  fireEvent(
    parent,
    new MouseEvent("pointermove", {
      clientX: 300,
      clientY: 150,
      bubbles: true,
    }),
  );
  expect(requestAnimationFrame).not.toHaveBeenCalled();
  expect(node.dataset.active).toBe("false");
  expect(node.style.getPropertyValue("--ambient-x")).toBe("0px");
});
it("pauses ambient motion and pointer updates while the document is hidden", () => {
  const { node, parent } = backdrop();
  expect(node.dataset.active).toBe("true");
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(node.dataset.active).toBe("false");
  fireEvent(
    parent,
    new MouseEvent("pointermove", {
      clientX: 300,
      clientY: 150,
      bubbles: true,
    }),
  );
  expect(requestAnimationFrame).not.toHaveBeenCalled();
});
