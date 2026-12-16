import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { generateFrames } from "./engine";
import { usePlayback } from "./usePlayback";
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
it("uses the selected speed and stops at the last frame", () => {
  vi.useFakeTimers();
  const frames = generateFrames([3, 2, 1], "Bubble Sort");
  const { result } = renderHook(() => usePlayback(frames, 2));
  act(() => result.current.setPlaying(true));
  act(() => vi.advanceTimersByTime(325));
  expect(result.current.step).toBe(1);
  act(() => vi.advanceTimersByTime(10000));
  expect(result.current.step).toBe(frames.length - 1);
  expect(result.current.playing).toBe(false);
});
it("resets playback when the trace changes and cancels its old timer", () => {
  vi.useFakeTimers();
  const first = generateFrames([3, 2, 1], "Bubble Sort");
  const second = generateFrames([1, 2, 3], "Linear Search", 2);
  const { result, rerender, unmount } = renderHook(
    ({ frames }) => usePlayback(frames, 1),
    { initialProps: { frames: first } },
  );
  act(() => result.current.setPlaying(true));
  act(() => vi.advanceTimersByTime(650));
  expect(result.current.step).toBe(1);
  rerender({ frames: second });
  expect(result.current.step).toBe(0);
  expect(result.current.playing).toBe(false);
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.step).toBe(0);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
it('pauses when the document is hidden and does not resume unexpectedly',()=>{
 vi.useFakeTimers();const hidden=vi.spyOn(document,'hidden','get').mockReturnValue(false);
 const frames=generateFrames([3,2,1],'Bubble Sort'),{result}=renderHook(()=>usePlayback(frames,1));
 act(()=>result.current.setPlaying(true));act(()=>vi.advanceTimersByTime(650));const index=result.current.step;
 hidden.mockReturnValue(true);act(()=>document.dispatchEvent(new Event('visibilitychange')));
 expect(result.current.playing).toBe(false);act(()=>vi.advanceTimersByTime(2000));expect(result.current.step).toBe(index);
 hidden.mockReturnValue(false);act(()=>document.dispatchEvent(new Event('visibilitychange')));expect(result.current.playing).toBe(false);hidden.mockRestore();
});
