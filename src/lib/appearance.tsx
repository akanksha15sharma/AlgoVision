import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { create } from "zustand";
import { safeStorage } from "./safeStorage";
import { persist, createJSONStorage } from "zustand/middleware";
type Theme = "light" | "dark" | "system";
export const useAppearance = create<{
  theme: Theme;
  effects: boolean;
  setTheme: (theme: Theme) => void;
  toggleEffects: () => void;
}>()(
  persist(
    (set) => ({
      theme: "system",
      effects: true,
      setTheme: (theme) => set({ theme }),
      toggleEffects: () => set((s) => ({ effects: !s.effects })),
    }),
    { name: "algovision-appearance",storage:createJSONStorage(()=>safeStorage),
      merge:(saved,current)=>{const value=saved as Partial<{theme:Theme;effects:boolean}>|null;return {...current,theme:value&&["system","light","dark"].includes(value.theme??"")?value.theme!:"system",effects:typeof value?.effects==="boolean"?value.effects:true};},
    },
  ),
);
function useMedia(query: string) {
  const [matches, setMatches] = useState(
    () =>
      typeof window.matchMedia === "function" &&
      window.matchMedia(query).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}
const AppearanceContext = createContext({ dark: false, reduceMotion: false });
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const { theme, effects } = useAppearance();
  const systemDark = useMedia("(prefers-color-scheme: dark)");
  const systemReduced = useMedia("(prefers-reduced-motion: reduce)");
  const dark = theme === "dark" || (theme === "system" && systemDark);
  const reduceMotion = systemReduced || !effects;
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.dataset.motion = reduceMotion ? "reduced" : "full";
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, [dark, reduceMotion]);
  return (
    <AppearanceContext.Provider value={{ dark, reduceMotion }}>
      {children}
    </AppearanceContext.Provider>
  );
}
export const useVisualPreferences = () => useContext(AppearanceContext);
