import type { Frame } from "../algorithms/engine";
export type PlaygroundProps = {
  frame: Frame;
  dark: boolean;
  reduceMotion: boolean;
  active: boolean;
  yaw: number;
  zoom: number;
  duration: number;
  onContextLost: () => void;
};
