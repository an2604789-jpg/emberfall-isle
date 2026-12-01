// The survivor: movement, gathering, eating, crafting and building.

import { VIEW, RECIPES } from "./config.js";
import { nearestNode, burst } from "./world.js";
import { sfx } from "./audio.js";

export function makePlayer() {
  return {
    x: VIEW.width / 2, y: VIEW.height / 2 + 60,
    vx: 0, vy: 0, face: 1, walk: 0,
    health: 100, hunger: 100,
    inv: { wood: 0, stone: 0, berry: 0, meal: 0, torch: 0 },
    swing: 0, hurtFlash: 0,
  };
}

export function movePlayer(player, keys, dt) {
  const speed = 170;
  let dx = 0, dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  const len = Math.hypot(dx, dy) || 1;
  player.vx = (dx / len) * speed;
  player.vy = (dy / len) * speed;
  player.x = Math.max(28, Math.min(VIEW.width - 28, player.x + player.vx * dt));
  player.y = Math.max(40, Math.min(VIEW.height - 28, player.y + player.vy * dt));
  if (dx !== 0) player.face = Math.sign(dx);
  if (dx !== 0 || dy !== 0) player.walk += dt * 10;
  player.swing = Math.max(0, player.swing - dt * 4);
  player.hurtFlash = Math.max(0, player.hurtFlash - dt * 3);
}

export function gather(player, world, say) {
  const node = nearestNode(world, player.x, player.y, 56);
  if (!node) { say("Nothing to gather here. Stand by a tree, rock or bush."); return; }
  player.swing = 1;
  player.face = node.x >= player.x ? 1 : -1;
  node.hp -= 1;
  sfx.gather();
  if (node.kind === "tree") { player.inv.wood += 1; burst(world, node.x, node.y - 14, "#8a5a2b"); say("Chopped wood. A campfire needs 3 wood and 2 stone."); }
  if (node.kind === "rock") { player.inv.stone += 1; burst(world, node.x, node.y, "#b8bec6"); say("Mined stone."); }
  if (node.kind === "bush") { player.inv.berry += 1; burst(world, node.x, node.y, "#7b5ea7"); say("Picked berries. Press Q to eat, or cook 2 at a fire."); }
  if (node.hp <= 0) node.regrow = node.kind === "bush" ? 18 : 30;
}

export function eat(player, say) {
  if (player.inv.meal > 0) {
    player.inv.meal -= 1;
    player.hunger = Math.min(100, player.hunger + 55);
    player.health = Math.min(100, player.health + 12);
    sfx.eat(); say("Ate a cooked meal. Warm and filling.");
  } else if (player.inv.berry > 0) {
    player.inv.berry -= 1;
    player.hunger = Math.min(100, player.hunger + 22);
    sfx.eat(); say("Ate berries.");
  } else {
    say("No food. Pick berries from a purple bush.");
  }
}

function canAfford(player, cost) {
  return Object.entries(cost).every(([item, n]) => player.inv[item] >= n);
}

function pay(player, cost) {
  for (const [item, n] of Object.entries(cost)) player.inv[item] -= n;
}

export function craft(player, world, recipeId, say) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return;
  if (!canAfford(player, recipe.cost)) {
    const need = Object.entries(recipe.cost).map(([i, n]) => `${n} ${i}`).join(" + ");
    say(`${recipe.label} needs ${need}.`);
    return;
  }
  if (recipeId === "meal") {
    const fire = world.buildings.find((b) => b.kind === "campfire" && Math.hypot(b.x - player.x, b.y - player.y) < 80);
    if (!fire) { say("Cooking needs a campfire nearby. Build one first (key 1)."); return; }
    pay(player, recipe.cost);
    player.inv.meal += 1;
    sfx.build(); say("Cooked a meal. Press Q to eat it.");
    return;
  }
  pay(player, recipe.cost);
  if (recipeId === "torch") {
    player.inv.torch += 1;
    sfx.build(); say("Torch lit. Wolves keep a little more distance.");
    return;
  }
  const spot = { x: player.x + player.face * 34, y: player.y + 10 };
  world.buildings.push({ kind: recipeId, x: spot.x, y: spot.y, hp: recipeId === "wall" ? 60 : 999, born: performance.now() });
  sfx.build();
  say(recipeId === "campfire" ? "Campfire built. Stand close to heal; cook with key 4." : "Log wall built. Wolves must chew through it.");
}
