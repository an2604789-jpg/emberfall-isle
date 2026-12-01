// Night wolves: they spawn at the island edge after dark, hunt the player,
// slow down in firelight and chew through log walls.

import { VIEW } from "./config.js";
import { sfx } from "./audio.js";

export function makeWolf(day) {
  const edge = Math.floor(Math.random() * 4);
  const pos = [
    { x: 30, y: Math.random() * VIEW.height },
    { x: VIEW.width - 30, y: Math.random() * VIEW.height },
    { x: Math.random() * VIEW.width, y: 34 },
    { x: Math.random() * VIEW.width, y: VIEW.height - 30 },
  ][edge];
  return { x: pos.x, y: pos.y, hp: 30 + day * 6, speed: 74 + day * 5, bite: 0, face: 1, leg: Math.random() * 6 };
}

function blockedByWall(wolf, world, nx, ny) {
  for (const b of world.buildings) {
    if (b.kind !== "wall") continue;
    if (Math.hypot(b.x - nx, b.y - ny) < 26) return b;
  }
  return null;
}

export function updateWolves(wolves, player, world, dt, onBite) {
  const fire = world.buildings.find((b) => b.kind === "campfire");
  for (const wolf of wolves) {
    const dx = player.x - wolf.x;
    const dy = player.y - wolf.y;
    const dist = Math.hypot(dx, dy) || 1;
    let speed = wolf.speed;
    if (fire && Math.hypot(fire.x - wolf.x, fire.y - wolf.y) < 150) speed *= 0.55;
    if (player.inv.torch > 0 && dist < 110) speed *= 0.8;
    const nx = wolf.x + (dx / dist) * speed * dt;
    const ny = wolf.y + (dy / dist) * speed * dt;
    const wall = blockedByWall(wolf, world, nx, ny);
    if (wall) {
      wall.hp -= 14 * dt;
      if (wall.hp <= 0) world.buildings = world.buildings.filter((b) => b !== wall);
    } else {
      wolf.x = nx; wolf.y = ny;
    }
    wolf.face = dx >= 0 ? 1 : -1;
    wolf.leg += dt * 9;
    wolf.bite -= dt;
    if (dist < 30 && wolf.bite <= 0) {
      wolf.bite = 0.9;
      onBite(wolf);
    }
  }
}

export function strikeWolves(wolves, player, mx, my, say) {
  player.swing = 1;
  player.face = mx >= player.x ? 1 : -1;
  let hit = false;
  for (const wolf of wolves) {
    if (Math.hypot(wolf.x - player.x, wolf.y - player.y) < 74) {
      wolf.hp -= 16;
      wolf.x += (wolf.x - player.x) * 0.35;
      wolf.y += (wolf.y - player.y) * 0.35;
      hit = true;
    }
  }
  if (hit) { sfx.hit(); say("You drove a wolf back. Keep the fire between you and the dark."); }
  return wolves.filter((w) => w.hp > 0);
}
