import {beforeAll} from "vitest";
import {preloadPages} from "../../app/routes";
beforeAll(async()=>{await preloadPages();});
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import App from "../../app/App";
import { algorithms, generateFrames } from "./engine";
import { definitions } from "./catalog";
import { usePreferences } from "../../stores/preferences";
beforeEach(() => usePreferences.setState({ completed: [] }));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
it.each(algorithms)(
  "%s works with custom input, synced code, counters, seeking, and both views",
  (algorithm) => {
    const { container } = render(
      <MemoryRouter
        initialEntries={[
          `/visualizer?algorithm=${encodeURIComponent(algorithm)}`,
        ]}
      >
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "3D" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.change(screen.getByLabelText(/Your array/), {
      target: { value: "3, 1, 2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    if (algorithm.endsWith("Search"))
      fireEvent.change(screen.getByRole("spinbutton", { name: /Target/ }), {
        target: { value: "2" },
      });
    const frames = generateFrames([3, 1, 2], algorithm, 2);
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(
      container.querySelector('[aria-current="step"] code'),
    ).toHaveTextContent(definitions[algorithm].code[frames[1].line].trim());
    expect(screen.getByLabelText("Comparison count")).toHaveTextContent(
      String(frames[1].comparisons),
    );
    fireEvent.click(screen.getByRole("button", { name: "2D" }));
    expect(screen.getByLabelText("Execution step")).toHaveValue("1");
    expect(screen.getByRole("img")).toHaveAccessibleName(
      `Array: ${frames[1].values.join(", ")}. ${frames[1].message}`,
    );
    fireEvent.change(screen.getByLabelText("Execution step"), {
      target: { value: String(frames.length - 1) },
    });
    const last = frames.at(-1)!;
    expect(screen.getByLabelText("Comparison count")).toHaveTextContent(
      String(last.comparisons),
    );
    expect(screen.getByLabelText("Swap count")).toHaveTextContent(
      String(last.swaps),
    );
    expect(screen.getByLabelText("Value write count")).toHaveTextContent(
      String(last.writes),
    );
    expect(screen.getByText(last.message)).toBeInTheDocument();
    expect(usePreferences.getState().completed).toContain(algorithm);
    fireEvent.click(screen.getByRole("button", { name: "3D" }));
    expect(screen.getByLabelText("Execution step")).toHaveValue(
      String(frames.length - 1),
    );
    expect(screen.getByRole("img")).toHaveAccessibleName(
      `3D array: ${last.values.join(", ")}. ${last.message}`,
    );
    fireEvent.change(screen.getByLabelText("Camera rotation"), {
      target: { value: "1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByLabelText("Camera zoom")).toHaveValue("1.15");
    fireEvent.click(screen.getByRole("button", { name: "Reset camera" }));
    expect(screen.getByLabelText("Camera rotation")).toHaveValue("-0.25");
    expect(screen.getByLabelText("Camera zoom")).toHaveValue("1");
    fireEvent.click(screen.getByLabelText("Reset visualization"));
    expect(screen.getByLabelText("Execution step")).toHaveValue("0");
  },
);
it("shows Merge Sort buffer writes in both views without replacing the array early", () => {
  render(
    <MemoryRouter initialEntries={["/visualizer?algorithm=Merge%20Sort"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText(/Your array/), {
    target: { value: "3, 1, 2" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  const frames = generateFrames([3, 1, 2], "Merge Sort"),
    index = frames.findIndex((f) => f.buffer?.items.length === 1);
  fireEvent.change(screen.getByLabelText("Execution step"), {
    target: { value: String(index) },
  });
  const buffer = screen.getByRole("list", { name: "Merge buffer values" });
  expect(within(buffer).getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getByRole("img")).toHaveAccessibleName(/3D array: 3, 1, 2/);
  fireEvent.click(screen.getByRole("button", { name: "2D" }));
  expect(
    screen.getByRole("list", { name: "Merge buffer values" }),
  ).toBeInTheDocument();
  expect(screen.getByLabelText("Execution step")).toHaveValue(String(index));
});
it("updates library categories and progress to cover all eight algorithms", () => {
  render(
    <MemoryRouter initialEntries={["/library?category=sorting"]}>
      <App />
    </MemoryRouter>,
  );
  for (const name of [
    "Bubble Sort",
    "Selection Sort",
    "Insertion Sort",
    "Merge Sort",
    "Quick Sort",
    "Heap Sort",
  ])
    expect(screen.getByRole("heading", { name })).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Linear Search" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Searching/ }));
  expect(
    screen.getByRole("heading", { name: "Binary Search" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Heap Sort" }),
  ).not.toBeInTheDocument();
});

it("continues playback across view changes and replays after completion", () => {
  vi.useFakeTimers();
  render(
    <MemoryRouter initialEntries={["/visualizer"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText(/Your array/), {
    target: { value: "3, 2, 1" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  fireEvent.change(screen.getByLabelText("Playback speed"), {
    target: { value: "2" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  act(() => vi.advanceTimersByTime(325));
  expect(screen.getByLabelText("Execution step")).toHaveValue("1");
  fireEvent.click(screen.getByRole("button", { name: "2D" }));
  act(() => vi.advanceTimersByTime(325));
  expect(screen.getByLabelText("Execution step")).toHaveValue("2");
  expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
  expect(screen.getByLabelText("Execution step")).toHaveValue("1");
  expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
  const last = generateFrames([3, 2, 1], "Bubble Sort").length - 1;
  fireEvent.change(screen.getByLabelText("Execution step"), {
    target: { value: String(last) },
  });
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  act(() => vi.advanceTimersByTime(325));
  expect(screen.getByLabelText("Execution step")).toHaveValue("1");
});
