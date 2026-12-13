import { barState } from "../features/visuals/barState";
import { motion } from "@motion-runtime";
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
          <motion.div
            layout
            className="bar-slot"
            key={frame.ids[index]}
            transition={{ duration: 0.22 }}
          >
            <div
              className={`bar ${barState(frame, index)}`}
              style={{ height: `${value * 1.9}px` }}
            >
              <b>{value}</b>
            </div>
            <span>{index}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function MergeBuffer({ frame }: { frame: Frame }) {
  if (!frame.buffer) return null;
  return (
    <div className="merge-buffer">
      <div>
        <strong>Merge buffer</strong>
        <span>Range starts at index {frame.buffer.start}</span>
      </div>
      <div
        className="buffer-values"
        role="list"
        aria-label="Merge buffer values"
      >
        {frame.buffer.items.length ? (
          frame.buffer.items.map((item, i) => (
            <span key={item.id} role="listitem">
              <b>{item.value}</b>
              <small>{frame.buffer!.start + i}</small>
            </span>
          ))
        ) : (
          <p>Choose the smaller value from the two halves.</p>
        )}
      </div>
    </div>
  );
}
