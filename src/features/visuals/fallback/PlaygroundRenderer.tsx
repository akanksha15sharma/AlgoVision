import PlaygroundScene from "./PlaygroundScene";
import type { PlaygroundProps } from "../PlaygroundProps";
export default function PlaygroundRenderer(props: PlaygroundProps) {
  return <PlaygroundScene {...props} />;
}
