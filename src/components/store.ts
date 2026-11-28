import { create } from "zustand";
import { route, stepFor } from "../data/network";

export const motion = { progress: 0, reduced: false };
export function goToStep(step: number, smooth = true) {
  const fraction = Math.min(route.length, Math.max(0, step)) / route.length;
  window.scrollTo({
    top: fraction * (document.documentElement.scrollHeight - innerHeight),
    behavior: smooth && !motion.reduced ? "smooth" : "instant",
  });
}
export function goToNeuron(layer: number, index: number) {
  goToStep(stepFor(layer, index), false);
}
type Selection = { layer: number; index: number };
type Journey = {
  step: number;
  stage: number;
  focus: number;
  selection: Selection | null;
  tech: string | null;
  setStep: (step: number) => void;
  select: (value: Selection | null) => void;
  setTech: (value: string | null) => void;
};
export const useJourney = create<Journey>((set) => ({
  step: 0,
  stage: -1,
  focus: -1,
  selection: null,
  tech: null,
  setStep: (step) =>
    set((state) => {
      if (state.step === step) return state;
      const stop = route[step - 1];
      return {
        step,
        stage: stop?.layer ?? -1,
        focus: stop?.index ?? -1,
        selection: null,
        tech: null,
      };
    }),
  select: (selection) => set({ selection, tech: null }),
  setTech: (tech) => set({ tech }),
}));
