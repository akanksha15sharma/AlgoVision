import type { Frame } from "../algorithms/engine";
export function barState(frame: Frame, index: number) {
  if (frame.active.includes(index)) return "comparing";
  if (frame.sorted.includes(index)) return "sorted";
  if (frame.pivot === index) return "pivot";
  if (frame.excluded.includes(index)) return "excluded";
  return "idle";
}
export const barColors = {
  comparing: "#ffc580",
  sorted: "#72e0bd",
  pivot: "#c1a0ff",
  excluded: "#526179",
  idle: "#9c9aeb",
};
