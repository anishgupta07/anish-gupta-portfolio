import { create } from "zustand";
import { stops } from "../data/network";
export const motion = { progress: 0, reduced: false };
type Selection = { layer: number; index: number };
type Journey = {
  stage: number;
  focus: number;
  selection: Selection | null;
  tech: string | null;
  setStage: (s: number, focus: number) => void;
  select: (s: Selection | null) => void;
  setTech: (t: string | null) => void;
};
export const useJourney = create<Journey>((set) => ({
  stage: -1,
  focus: -1,
  selection: null,
  tech: null,
  setStage: (stage, focus) =>
    set((state) =>
      state.stage === stage
        ? state.focus === focus
          ? state
          : { focus }
        : { stage, focus },
    ),
  select: (selection) => {
    if (selection) window.scrollTo({top: window.scrollY, behavior: "instant"});
    set({ selection, tech: null });
  },
  setTech: (tech) => set({ tech }),
}));
export function jump(layer: number) {
  const p = layer < 0 ? 0 : layer === 5 ? 1 : stops[layer];
  window.scrollTo({
    top: p * (document.documentElement.scrollHeight - innerHeight),
    behavior: motion.reduced ? "instant" : "smooth",
  });
}
