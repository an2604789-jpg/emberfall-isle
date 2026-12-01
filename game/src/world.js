// Island generation: a fixed, hand-placed layout so every run reads clearly,
// with small seeded jitter for trees, rocks and berry bushes.

import { VIEW } from "./config.js";

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TREE_SPOTS = [
  [120, 110], [210, 80], [330, 120], [640, 90], [760, 130], [850, 90],
  [90, 300], [170, 390], [300, 440], [700, 430], [820, 360], [880, 260],
  [430, 80], [540, 150], [120, 470], [880, 470],
];
const ROCK_SPOTS = [[260, 210], [560, 330], [790, 210], [380, 380], [660, 470], [90, 180]];
const BUSH_SPOTS = [[200, 280], [470, 230], [720, 290], [340, 300], [590, 120], [830, 440]];

export function makeWorld(seed = 7) {
  const rnd = mulberry(seed);
  const jitter = (x, y, amt) => [x + (rnd() - 0.5) * amt, y + (rnd() - 0.5) * amt];
  const nodes = [];
  for (const [x, y] of TREE_SPOTS) {
    const [jx, jy] = jitter(x, y, 26);
    nodes.push({ kind: "tree", x: jx, y: jy, hp: 3, maxHp: 3, r: 20, regrow: 0 });
  }
  for (const [x, y] of ROCK_SPOTS) {
    const [jx, jy] = jitter(x, y, 20);
    nodes.push({ kind: "rock", x: jx, y: jy, hp: 3, maxHp: 3, r: 17, regrow: 0 });
  }
  for (const [x, y] of BUSH_SPOTS) {
    const [jx, jy] = jitter(x, y, 20);
    nodes.push({ kind: "bush", x: jx, y: jy, hp: 2, maxHp: 2, r: 16, regrow: 0 });
  }
  const grass = [];
  for (let i = 0; i < 90; i++) {
    grass.push({ x: 40 + rnd() * (VIEW.width - 80), y: 40 + rnd() * (VIEW.height - 80), s: 0.6 + rnd() });
  }
  return { nodes, grass, buildings: [], particles: [] };
}

export function nearestNode(world, x, y, maxDist) {
  let best = null;
  let bestDist = maxDist;
  for (const node of world.nodes) {
    if (node.hp <= 0) continue;
    const d = Math.hypot(node.x - x, node.y - y);
    if (d < bestDist) { best = node; bestDist = d; }
  }
  return best;
}

export function burst(world, x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 30 + Math.random() * 70;
    world.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.5, color });
  }
}
