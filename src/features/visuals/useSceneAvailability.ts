import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
export function useSceneAvailability(
  host: RefObject<HTMLDivElement | null>,
  reduceMotion: boolean,
) {
  const [visible, setVisible] = useState(false),
    [pageActive, setPageActive] = useState(() => !document.hidden),
    [webgl, setWebgl] = useState(false);
  const checked = useRef(false);
  const fail = useCallback(() => setWebgl(false), []);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setVisible(entries[0].isIntersecting);
      },
      { rootMargin: "80px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [host]);
  useEffect(() => {
    const update = () => setPageActive(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (
      !visible ||
      !pageActive ||
      reduceMotion ||
      checked.current ||
      typeof WebGL2RenderingContext === "undefined"
    )
      return;
    checked.current = true;
    try {
      const canvas = document.createElement("canvas"),
        context = canvas.getContext("webgl2");
      setWebgl(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setWebgl(false);
    }
  }, [visible, pageActive, reduceMotion]);
  return { active: visible && pageActive, webgl, fail };
}
