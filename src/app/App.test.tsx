import {beforeAll} from "vitest";
import {preloadPages} from "./routes";
beforeAll(async()=>{await preloadPages();});
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import App from "./App";
afterEach(cleanup);
it("validates input and steps through a visualization", () => {
  render(
    <MemoryRouter initialEntries={["/visualizer"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText(/Your array/), {
    target: { value: "1, nope, 3" },
  });
  fireEvent.click(screen.getByText("Apply"));
  expect(screen.getByRole("alert")).toHaveTextContent("3–24");
  fireEvent.change(screen.getByLabelText(/Your array/), {
    target: { value: "3, 2, 1" },
  });
  fireEvent.click(screen.getByText("Apply"));
  fireEvent.click(screen.getByLabelText("Next step"));
  expect(screen.getByText("Compare 3 and 2.")).toBeInTheDocument();
});
it("routes to the library and filters algorithms", () => {
  render(
    <MemoryRouter initialEntries={["/library"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Search algorithms"), {
    target: { value: "Binary" },
  });
  expect(
    screen.getByRole("heading", { name: "Binary Search" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Bubble Sort" }),
  ).not.toBeInTheDocument();
});

it("keeps an empty or out-of-range search target invalid instead of searching for zero", () => {
  render(
    <MemoryRouter initialEntries={["/?algorithm=Binary%20Search"]}>
      <App />
    </MemoryRouter>,
  );
  const target = screen.getByRole("spinbutton", { name: /Target/ });
  for (const value of ["", "0", "101", "2.5"]) {
    fireEvent.change(target, { target: { value } });
    expect(screen.getByRole("alert")).toHaveTextContent("target integer");
    expect(screen.getByRole("button", { name: "Play" })).toBeDisabled();
  }
  fireEvent.change(target, { target: { value: "42" } });
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Play" })).toBeEnabled();
});

it("opens the selected library algorithm and resets when the algorithm changes", () => {
  render(
    <MemoryRouter initialEntries={["/library"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("link", { name: /Binary Search/ }));
  expect(screen.getByRole("combobox", { name: "Algorithm" })).toHaveValue(
    "Binary Search",
  );
  fireEvent.click(screen.getByRole("button", { name: "Next step" }));
  expect(
    screen.getByText("Binary search starts with a sorted array."),
  ).toBeInTheDocument();
  fireEvent.change(screen.getByRole("combobox", { name: "Algorithm" }), {
    target: { value: "Selection Sort" },
  });
  expect(
    screen.getByText("Ready when you are. Press play to explore."),
  ).toBeInTheDocument();
  expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
});

it("finds a search target, reports a missing target, and can reset", () => {
  render(
    <MemoryRouter initialEntries={["/?algorithm=Linear%20Search"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText(/Your array/), {
    target: { value: "42, 3, 9" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  fireEvent.click(screen.getByLabelText("Next step"));
  fireEvent.click(screen.getByLabelText("Next step"));
  expect(screen.getByText("Found 42 at index 0.")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("spinbutton", { name: /Target/ }), {
    target: { value: "99" },
  });
  for (let i = 0; i < 4; i++)
    fireEvent.click(screen.getByLabelText("Next step"));
  expect(screen.getByText("99 was not found.")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Reset visualization"));
  expect(screen.getByLabelText("Previous step")).toBeDisabled();
  expect(
    screen.getByText("Ready when you are. Press play to explore."),
  ).toBeInTheDocument();
});

it("accepts the maximum array size and gives its chart room to scroll", () => {
  render(
    <MemoryRouter initialEntries={["/visualizer"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: "2D" }));
  const input = Array.from({ length: 24 }, (_, i) => 100 - i).join(", ");
  fireEvent.change(screen.getByLabelText(/Your array/), {
    target: { value: input },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByRole("img")).toHaveStyle({ minWidth: "768px" });
  expect(
    screen.getByRole("region", { name: /Array visualization/ }),
  ).toHaveAttribute("tabindex", "0");
  fireEvent.click(
    screen.getByRole("button", { name: "Generate random array" }),
  );
  const values = (screen.getByLabelText(/Your array/) as HTMLInputElement).value
    .split(",")
    .map(Number);
  expect(values).toHaveLength(24);
  expect(values.every((v) => v >= 1 && v <= 100)).toBe(true);
});

it("rejects non-decimal array values and keeps the current trace", () => {
  render(
    <MemoryRouter initialEntries={["/visualizer"]}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: "2D" }));
  for (const value of [
    "1, 0x10, 3",
    "1, 1e2, 3",
    "1, , 3",
    "0, 2, 3",
    "101, 2, 3",
    "1.5, 2, 3",
    "1, 2",
  ]) {
    fireEvent.change(screen.getByLabelText(/Your array/), {
      target: { value },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAccessibleName(/Array: 64, 34/);
  }
});
