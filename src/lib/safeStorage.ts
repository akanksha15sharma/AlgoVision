import type { StateStorage } from 'zustand/middleware';
/** Persistence must never prevent controls from working when storage is denied/full. */
export const safeStorage: StateStorage = {
    getItem(key) { try {
        const value = localStorage.getItem(key);
        if (value !== null)
            JSON.parse(value);
        return value;
    }
    catch {
        return null;
    } },
    setItem(key, value) { try {
        localStorage.setItem(key, value);
    }
    catch { /* Current session remains usable. */ } },
    removeItem(key) { try {
        localStorage.removeItem(key);
    }
    catch { /* Storage may be denied by the browser. */ } },
};
