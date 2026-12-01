// Shared numbers for Emberfall Isle: world size, day length, recipes and item names.

export const VIEW = { width: 960, height: 540 };
export const DAY_SECONDS = 90;
export const NIGHT_START = 0.62;
export const DUSK_START = 0.5;

export const ITEMS = {
  wood: { icon: "🪵", name: "WOOD" },
  stone: { icon: "🪨", name: "STONE" },
  berry: { icon: "🫐", name: "BERRY" },
  meal: { icon: "🍲", name: "MEAL" },
  torch: { icon: "🔦", name: "TORCH" },
};

export const RECIPES = [
  { key: "1", id: "campfire", label: "Campfire", cost: { wood: 3, stone: 2 }, note: "light + heal" },
  { key: "2", id: "wall", label: "Log wall", cost: { wood: 2 }, note: "blocks wolves" },
  { key: "3", id: "torch", label: "Torch", cost: { wood: 1, stone: 1 }, note: "carry light" },
  { key: "4", id: "meal", label: "Cook meal", cost: { berry: 2 }, note: "at a campfire" },
];

export function phaseName(t) {
  if (t < 0.3) return "Morning";
  if (t < DUSK_START) return "Afternoon";
  if (t < NIGHT_START) return "Dusk";
  if (t < 0.9) return "Night";
  return "Dawn";
}

export function darknessAt(t) {
  if (t < DUSK_START) return 0;
  if (t < NIGHT_START) return (t - DUSK_START) / (NIGHT_START - DUSK_START) * 0.55;
  if (t < 0.9) return 0.78;
  return Math.max(0, 0.78 - (t - 0.9) / 0.1 * 0.78);
}
