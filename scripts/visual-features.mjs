import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
function available(name) {
  try {
    require.resolve(name);
    return true;
  } catch {
    return false;
  }
}
export function visualFeatures() {
  return {
    three: available("three") && available("@react-three/fiber"),
    motion: available("motion/react"),
    types: available("@types/three/package.json"),
  };
}
export function visualAliases() {
  const features = visualFeatures();
  const path = (relative) => new URL(relative, import.meta.url).pathname;
  return {
    "@scene-renderer": path(
      `../src/features/visuals/${features.three ? "enhanced/AlgorithmScene" : "fallback/SceneRenderer"}.tsx`,
    ),
    "@playground-renderer": path(
      `../src/features/visuals/${features.three ? "enhanced/PlaygroundScene" : "fallback/PlaygroundRenderer"}.tsx`,
    ),
    "@structure-renderer": path(
      features.three ? "../src/features/visuals/enhanced/StructureScene.tsx" : "../src/features/structures/Diagram.tsx",
    ),
    "@motion-runtime": path(
      `../src/features/visuals/${features.motion ? "enhanced/motion.ts" : "fallback/motion.tsx"}`,
    ),
  };
}
