import type { SceneProps } from "../types";
/** A local CSS 3D illustration also serves browsers without WebGL. */
export default function AlgorithmScene({
  frame,
  yaw,
  reduceMotion,
}: SceneProps) {
  return (
    <div
      className={`dimensional-scene ${reduceMotion ? "still" : ""}`}
      aria-hidden="true"
    >
      <div className="scene-orbit orbit-one" />
      <div className="scene-orbit orbit-two" />
      <div
        className="scene-plinth"
        style={{ transform: `rotateX(55deg) rotateZ(${-32 + yaw * 15}deg)` }}
      >
        <div className="plinth-grid" />
        {frame.values.map((v, i) => {
          const active = frame.active.includes(i),
            sorted = frame.sorted.includes(i);
          return (
            <div
              className={`scene-column ${active ? "is-active" : ""} ${sorted ? "is-sorted" : ""}`}
              key={i}
              style={
                {
                  left: `${14 + i * 11.5}%`,
                  height: 66 + v * 1.25,
                  transform: `translateZ(${18 + i * 2}px) rotateX(-90deg)`,
                  "--column-height": `${66 + v * 1.25}px`,
                } as React.CSSProperties
              }
            >
              <i className="column-front" />
              <i className="column-side" />
              <i className="column-top" />
              <span>{v}</span>
            </div>
          );
        })}
        <span className="plinth-label">ALGORITHM / 001</span>
      </div>
      <div className="scene-satellite satellite-one" />
      <div className="scene-satellite satellite-two" />
      <div className="scene-particle particle-one" />
      <div className="scene-particle particle-two" />
    </div>
  );
}
