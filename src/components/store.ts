import { create } from "zustand";
import { route, stepFor } from "../data/network";
export const motion = { progress: 0, reduced: false, stops: [0] as number[] };
export function goToStep(step: number, smooth = true) {
  const top = motion.stops[Math.max(0, Math.min(route.length, step))];
  if (top !== undefined)
    window.scrollTo({
      top,
      behavior: smooth && !motion.reduced ? "smooth" : "instant",
    });
}
export function goToNeuron(layer: number, index: number) {
  goToStep(stepFor(layer, index), false);
}
type Journey = {
  step: number;
  tech: string | null;
  setStep: (step: number) => void;
  setTech: (tech: string | null) => void;
};
export const useJourney = create<Journey>((set) => ({
  step: 0,
  tech: null,
  setStep: (step) => set((s) => (s.step === step ? s : { step, tech: null })),
  setTech: (tech) => set({ tech }),
}));
