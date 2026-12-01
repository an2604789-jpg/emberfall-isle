// Emberfall Isle entry point: game state, input, the day-night loop and
// staged scenes used to take the entry screenshots.

import { DAY_SECONDS, NIGHT_START } from "./config.js";
import { makeWorld } from "./world.js";
import { makePlayer, movePlayer, gather, eat, craft } from "./player.js";
import { makeWolf, updateWolves, strikeWolves } from "./enemies.js";
import { render } from "./render.js";
import { buildHud, updateHud, say, setBuildPanel, showOverlay, hideOverlay } from "./hud.js";
import { sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const keys = new Set();
const params = new URLSearchParams(location.search);
const scene = params.get("scene");

const state = {
  world: makeWorld(7),
  player: makePlayer(),
  wolves: [],
  day: 1,
  time: 0.08,
  started: false,
  over: false,
  spawnTimer: 0,
  panelOpen: false,
};

function reset() {
  state.world = makeWorld(7);
  state.player = makePlayer();
  state.wolves = [];
  state.day = 1;
  state.time = 0.08;
  state.over = false;
  state.spawnTimer = 0;
  say("Gather wood and berries before dark. Press E near a tree.");
}

function stageScene(name) {
  reset();
  state.started = true;
  hideOverlay();
  const p = state.player;
  if (name === "cover") {
    state.time = 0.58;
    p.x = 470; p.y = 300;
    Object.assign(p.inv, { wood: 6, stone: 3, berry: 4, meal: 1, torch: 1 });
    state.world.buildings.push({ kind: "campfire", x: 520, y: 320, hp: 999 });
    state.world.buildings.push({ kind: "wall", x: 600, y: 300, hp: 60 });
    state.world.buildings.push({ kind: "wall", x: 600, y: 340, hp: 60 });
    const wolf = makeWolf(1); wolf.x = 680; wolf.y = 315; wolf.face = -1;
    state.wolves.push(wolf);
    say("Dusk on Day 1: fire lit, wall up, a wolf tests the light.");
  } else if (name === "day") {
    state.time = 0.18;
    p.x = 330; p.y = 170;
    Object.assign(p.inv, { wood: 2, berry: 1 });
    say("Morning: chop wood, mine stone, pick berries.");
  } else if (name === "night") {
    state.time = 0.76;
    p.x = 480; p.y = 290;
    Object.assign(p.inv, { wood: 3, stone: 1, berry: 2, torch: 1 });
    state.world.buildings.push({ kind: "campfire", x: 520, y: 315, hp: 999 });
    for (const [x, y] of [[650, 250], [330, 380], [700, 400]]) {
      const wolf = makeWolf(1); wolf.x = x; wolf.y = y;
      state.wolves.push(wolf);
    }
    say("Night: wolves circle the firelight. Strike with the mouse.");
  } else if (name === "build") {
    state.time = 0.45;
    p.x = 450; p.y = 320;
    Object.assign(p.inv, { wood: 5, stone: 3, berry: 3 });
    state.world.buildings.push({ kind: "campfire", x: 505, y: 335, hp: 999 });
    state.panelOpen = true;
    setBuildPanel(true);
    say("Craft before dark: fire, walls, torch, cooked meals.");
  }
}

function start() {
  if (state.started) return;
  state.started = true;
  hideOverlay();
}

addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  start();
  keys.add(key);
  if (state.over) {
    if (key === "r") { reset(); hideOverlay(); }
    return;
  }
  if (key === "e" || key === " ") gather(state.player, state.world, say);
  if (key === "q") eat(state.player, say);
  if (key === "b") { state.panelOpen = !state.panelOpen; setBuildPanel(state.panelOpen); }
  if (key === "r") reset();
  const recipe = { 1: "campfire", 2: "wall", 3: "torch", 4: "meal" }[key];
  if (recipe) craft(state.player, state.world, recipe, say);
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
});
addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
canvas.addEventListener("pointerdown", (event) => {
  start();
  if (state.over) return;
  const rect = canvas.getBoundingClientRect();
  const mx = (event.clientX - rect.left) * (canvas.width / rect.width);
  const my = (event.clientY - rect.top) * (canvas.height / rect.height);
  state.wolves = strikeWolves(state.wolves, state.player, mx, my, say);
});

function step(dt) {
  if (!state.started || state.over) return;
  const wasNight = state.time >= NIGHT_START;
  state.time += dt / DAY_SECONDS;
  if (state.time >= 1) {
    state.time -= 1;
    state.day += 1;
    state.wolves = [];
    sfx.dawn();
    say(`Dawn of Day ${state.day}. You survived the night.`);
  }
  const isNight = state.time >= NIGHT_START;
  if (isNight && !wasNight) { sfx.wolf(); say("Night falls. Wolves are coming — stay near the fire."); }

  movePlayer(state.player, keys, dt);
  state.player.hunger = Math.max(0, state.player.hunger - dt * 0.55);
  const fire = state.world.buildings.find((b) => b.kind === "campfire");
  const nearFire = fire && Math.hypot(fire.x - state.player.x, fire.y - state.player.y) < 90;
  if (state.player.hunger <= 0) state.player.health -= dt * 2.2;
  else if (nearFire && state.player.hunger > 30) state.player.health = Math.min(100, state.player.health + dt * 1.6);

  if (isNight) {
    state.spawnTimer -= dt;
    const cap = 2 + state.day;
    if (state.spawnTimer <= 0 && state.wolves.length < cap) {
      state.wolves.push(makeWolf(state.day));
      state.spawnTimer = 7;
    }
  }
  updateWolves(state.wolves, state.player, state.world, dt, () => {
    state.player.health -= 7;
    state.player.hurtFlash = 1;
    sfx.hurt();
    say("A wolf bit you! Strike it back or retreat to the fire.");
  });

  for (const node of state.world.nodes) {
    if (node.hp <= 0) {
      node.regrow -= dt;
      if (node.regrow <= 0) node.hp = node.maxHp;
    }
  }
  state.world.particles = state.world.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of state.world.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }

  if (state.player.health <= 0) {
    state.over = true;
    showOverlay("The island wins", `You survived to Day ${state.day}. The fire goes out, and the wolves move on.`);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  render(ctx, state, now);
  updateHud(state, dt);
  requestAnimationFrame(frame);
}

buildHud();
if (scene) stageScene(scene);
else reset();
requestAnimationFrame(frame);
