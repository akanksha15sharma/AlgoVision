import { execFileSync } from "node:child_process";
import { visualFeatures } from "./visual-features.mjs";
const features = visualFeatures();
if (features.three && features.motion && features.types) {
  execFileSync(
    process.execPath,
    ["node_modules/typescript/bin/tsc", "-p", "tsconfig.visuals.json"],
    { stdio: "inherit" },
  );
  execFileSync(
    process.execPath,
    ["node_modules/typescript/bin/tsc", "-p", "tsconfig.visuals-tests.json"],
    { stdio: "inherit" },
  );
  console.log(
    "Three.js, React Three Fiber, Motion, and renderer integration tests typechecked.",
  );
} else {
  console.log(
    `Visual renderers: ${features.three ? "Three.js/R3F" : "CSS 3D"}; ${features.motion ? "Motion" : "Web Animations"}. Enhanced typechecking requires all optional visual packages.`,
  );
  if (process.argv.includes("--require")) {
    console.error(
      "Install the optional visual packages with network access, then rerun npm run typecheck.",
    );
    process.exitCode = 1;
  }
}
