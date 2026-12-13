import type { Frame } from "../algorithms/engine";
export type SceneProps = {
  frame: Frame;
  reduceMotion: boolean;
  dark: boolean;
  active: boolean;
  yaw: number;
  onContextLost?: () => void;
};
