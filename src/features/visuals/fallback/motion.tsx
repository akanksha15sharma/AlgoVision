import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { useVisualPreferences } from "../../../lib/appearance";
type MotionState = { opacity?: number; y?: number; scale?: number };
type MotionProps = ComponentProps<"div"> & {
  initial?: MotionState | false;
  animate?: MotionState;
  whileInView?: MotionState;
  exit?: MotionState;
  transition?: {
    duration?: number;
    delay?: number;
    ease?: [number, number, number, number];
  };
  viewport?: { once?: boolean; amount?: number };
  whileHover?: MotionState;
  whileTap?: MotionState;
  layout?: boolean;
  children?: ReactNode;
};
/** Offline motion adapter. Installed builds use Motion's renderer instead. */
function MotionDiv({
  initial,
  animate,
  whileInView,
  exit: _exit,
  transition,
  viewport,
  whileHover: _hover,
  whileTap: _tap,
  layout: _layout,
  ...props
}: MotionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { reduceMotion } = useVisualPreferences();
  useEffect(() => {
    const node = ref.current;
    if (!node || !initial || !node.animate || reduceMotion) return;
    let animation: Animation | undefined;
    const play = () => {
      animation = node.animate(
        [
          {
            opacity: initial.opacity ?? 1,
            transform: `translateY(${initial.y ?? 0}px) scale(${initial.scale ?? 1})`,
          },
          {
            opacity: (animate ?? whileInView)?.opacity ?? 1,
            transform: "translateY(0) scale(1)",
          },
        ],
        {
          duration: (transition?.duration ?? 0.5) * 1000,
          delay: (transition?.delay ?? 0) * 1000,
          easing: transition?.ease
            ? `cubic-bezier(${transition.ease.join(",")})`
            : "cubic-bezier(.22,1,.36,1)",
          fill: "backwards",
        },
      );
    };
    if (whileInView && typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            play();
            observer.disconnect();
          }
        },
        { threshold: viewport?.amount ?? 0.1 },
      );
      observer.observe(node);
      return () => {
        observer.disconnect();
        animation?.cancel();
      };
    }
    play();
    return () => animation?.cancel();
  }, [reduceMotion]);
  return <div ref={ref} {...props} />;
}
export const motion = { div: MotionDiv };

export function MotionConfig({
  children,
}: {
  children: ReactNode;
  reducedMotion?: "always" | "never" | "user";
}) {
  return <>{children}</>;
}
