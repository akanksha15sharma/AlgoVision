import { create } from "zustand";
import { persist } from "zustand/middleware";
type Preferences = {
  completed: string[];
  markComplete: (name: string) => void;
};
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      completed: [],
      markComplete: (name) =>
        set((s) => ({ completed: [...new Set([...s.completed, name])] })),
    }),
    { name: "algovision-progress" },
  ),
);
