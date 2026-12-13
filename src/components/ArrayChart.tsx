import type { Frame } from "../features/algorithms/engine";

export function ArrayChart({ frame }: { frame: Frame }) {
  return (
    <div
      className="chart-scroll"
      tabIndex={0}
      role="region"
      aria-label="Array visualization; scroll horizontally for larger arrays"
    >
      <div
        className="chart"
        style={{ minWidth: `${frame.values.length * 32}px` }}
        role="img"
        aria-label={`Array: ${frame.values.join(", ")}. ${frame.message}`}
      >
        {frame.values.map((value, index) => (
          <div className="bar-slot" key={index}>
            <div
              className={`bar ${frame.active.includes(index) ? "comparing" : ""} ${frame.sorted.includes(index) ? "sorted" : ""}`}
              style={{ height: `${value * 1.9}px` }}
            >
              <b>{value}</b>
            </div>
            <span>{index}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
