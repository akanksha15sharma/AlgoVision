import { create } from "zustand";
import { safeStorage } from "../lib/safeStorage";
import { algorithms } from "../features/algorithms/types";
import { persist, createJSONStorage } from "zustand/middleware";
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
    { name: "algovision-progress",storage:createJSONStorage(()=>safeStorage),
      merge:(saved,current)=>{const data=saved as {completed?:unknown}|null;return {...current,completed:Array.isArray(data?.completed)?[...new Set(data.completed.filter((name):name is string=>typeof name==="string"&&algorithms.includes(name as typeof algorithms[number])))]:[]};},
    },
  ),
);
