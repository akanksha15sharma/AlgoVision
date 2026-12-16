import { useCallback, useEffect, useState, type SetStateAction } from "react";

/** Playback owns time; the algorithm engine remains deterministic and synchronous. */
export function usePlayback<T>(frames: T[], speed: number) {
  const [state, setState] = useState({
    trace: frames,
    index: 0,
    playing: false,
  });
  // Derive the first frame immediately when inputs change, before effect cleanup.
  const current =
    state.trace === frames
      ? state
      : { trace: frames, index: 0, playing: false };
  useEffect(() => {
    setState((s) =>
      s.trace === frames ? s : { trace: frames, index: 0, playing: false },
    );
  }, [frames]);
  const setStep = useCallback(
    (update: SetStateAction<number>) =>
      setState((s) => {
        const index = s.trace === frames ? s.index : 0;
        return {
          trace: frames,
          playing: s.trace === frames ? s.playing : false,
          index: Math.max(
            0,
            Math.min(
              frames.length - 1,
              typeof update === "function" ? update(index) : update,
            ),
          ),
        };
      }),
    [frames],
  );
  const setPlaying = useCallback(
    (update: SetStateAction<boolean>) =>
      setState((s) => ({
        trace: frames,
        index: s.trace === frames ? s.index : 0,
        playing:
          typeof update === "function"
            ? update(s.trace === frames && s.playing)
            : update,
      })),
    [frames],
  );
  useEffect(()=>{
    const pause=()=>{if(document.hidden)setPlaying(false);};
    document.addEventListener("visibilitychange",pause);
    return()=>document.removeEventListener("visibilitychange",pause);
  },[setPlaying]);
  useEffect(() => {
    if (!current.playing || document.hidden) return;
    const timer = setInterval(
      () =>
        setState((s) => {
          if (s.trace !== frames) return s;
          const index = Math.min(s.index + 1, frames.length - 1);
          return { ...s, index, playing: index < frames.length - 1 };
        }),
      650 / (Number.isFinite(speed) && speed > 0 ? speed : 1),
    );
    return () => clearInterval(timer);
  }, [current.playing, frames, speed]);
  return { step: current.index, playing: current.playing, setStep, setPlaying };
}
