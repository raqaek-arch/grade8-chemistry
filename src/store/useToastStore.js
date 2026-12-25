import { create } from 'zustand';

let nextId = 1;

/** Transient toasts (not persisted). kinds: 'xp' | 'badge' | 'practice' | 'info' */
export const useToastStore = create((set) => ({
  toasts: [],
  push: (text, kind = 'xp', ms = 1850) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, kind }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), ms);
  },
}));

export const toast = (text, kind, ms) => useToastStore.getState().push(text, kind, ms);
