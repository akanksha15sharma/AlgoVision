import {beforeAll} from "vitest";
import {preloadPages} from "../../app/routes";
beforeAll(async()=>{await preloadPages();});
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import App from "../../app/App";
import { useAppearance } from "../../lib/appearance";
beforeEach(() => {
  useAppearance.setState({ theme: "light", effects: true });
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function home() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}
it("opens the functional playground from the landing page", () => {
  home();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "A new dimension",
  );
  fireEvent.click(screen.getByRole("link", { name: "Enter the playground" }));
  expect(screen.getByRole("combobox", { name: "Algorithm" })).toHaveValue(
    "Bubble Sort",
  );
});
it("steps and rotates the dimensional demo without requiring WebGL", () => {
  home();
  fireEvent.click(screen.getByLabelText("Step 3D demonstration"));
  expect(
    screen.getByRole("img", { name: /Three-dimensional/ }),
  ).toHaveAccessibleName(/Compare 64 and 34/);
  fireEvent.change(
    screen.getByRole("slider", { name: "Rotate 3D illustration" }),
    { target: { value: "0.75" } },
  );
  expect(
    screen.getByRole("slider", { name: "Rotate 3D illustration" }),
  ).toHaveValue("0.75");
  fireEvent.click(screen.getByLabelText("Reset 3D demonstration"));
  expect(
    screen.getByRole("slider", { name: "Rotate 3D illustration" }),
  ).toHaveValue("0");
  expect(
    screen.getByRole("img", { name: /Three-dimensional/ }),
  ).toHaveAccessibleName(/Ready when you are/);
});
it("pauses the demo when the page becomes hidden", () => {
  vi.useFakeTimers();
  home();
  fireEvent.click(screen.getByLabelText("Play 3D demonstration"));
  act(() => vi.advanceTimersByTime(325));
  expect(screen.getByLabelText("Pause 3D demonstration")).toBeInTheDocument();
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(screen.getByLabelText("Play 3D demonstration")).toBeInTheDocument();
  hidden.mockRestore();
});
it("switches themes and persists appearance without affecting algorithm progress", () => {
  home();
  fireEvent.click(screen.getByLabelText("Switch to dark theme"));
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  expect(
    JSON.parse(localStorage.getItem("algovision-appearance")!).state.theme,
  ).toBe("dark");
  fireEvent.click(screen.getByLabelText("Switch to light theme"));
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
});
it("supports a manual effects toggle and respects OS reduced motion", () => {
  home();
  fireEvent.click(screen.getByLabelText("Turn decorative motion off"));
  expect(document.documentElement).toHaveAttribute("data-motion", "reduced");
  fireEvent.click(screen.getByLabelText("Turn decorative motion on"));
  expect(document.documentElement).toHaveAttribute("data-motion", "full");
  cleanup();
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("reduced-motion"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  home();
  expect(document.documentElement).toHaveAttribute("data-motion", "reduced");
});
it("opens FAQ answers and routes mobile navigation", () => {
  home();
  const faq = screen.getByRole("button", {
    name: "Where is my learning progress saved?",
  });
  fireEvent.click(faq);
  expect(faq).toHaveAttribute("aria-expanded", "true");
  expect(
    screen.getByText(/Your completed algorithms are saved in this browser/),
  ).toBeVisible();
  fireEvent.click(screen.getByLabelText("Open navigation"));
  expect(screen.getByLabelText("Close navigation")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  fireEvent.click(screen.getByRole("link", { name: "Library" }));
  expect(screen.getByLabelText("Open navigation")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  expect(
    screen.getByRole("textbox", { name: "Search algorithms" }),
  ).toBeInTheDocument();
});

it("keeps the skip link on the current page and focuses the content", () => {
  home();
  fireEvent.click(screen.getByRole("link", { name: "Skip to content" }));
  expect(screen.getByRole("main")).toHaveFocus();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "A new dimension",
  );
});

it("uses each pointer movement delta and stops rotation after pointer capture is lost", () => {
  home();
  const stage = screen.getByRole("img", { name: /Three-dimensional/ });
  Object.defineProperty(stage, "setPointerCapture", { value: vi.fn() });
  const pointer = (type: string, clientX: number) =>
    fireEvent(
      stage,
      Object.assign(new MouseEvent(type, { clientX, bubbles: true }), {
        pointerId: 1,
      }),
    );
  act(() => {
    pointer("pointerdown", 100);
    pointer("pointermove", 136);
    pointer("pointermove", 172);
  });
  expect(
    Number(
      (
        screen.getByRole("slider", {
          name: "Rotate 3D illustration",
        }) as HTMLInputElement
      ).value,
    ),
  ).toBeCloseTo(0.4);
  pointer("lostpointercapture", 172);
  pointer("pointermove", 208);
  expect(
    Number(
      (
        screen.getByRole("slider", {
          name: "Rotate 3D illustration",
        }) as HTMLInputElement
      ).value,
    ),
  ).toBeCloseTo(0.4);
});
