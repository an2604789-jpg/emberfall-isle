// Canvas rendering: the island, its resources and buildings, the survivor,
// the wolves, and the day-night light that ties them together.

import { VIEW, darknessAt } from "./config.js";

function skyTint(time) {
  if (time < 0.5) return "rgba(255, 236, 170, 0.10)";
  if (time < 0.62) return "rgba(255, 140, 60, 0.20)";
  return "rgba(30, 40, 90, 0.12)";
}

function drawIsland(ctx, world, time) {
  ctx.fillStyle = "#3e7ea6";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = "#e8d49a";
  roundRect(ctx, 18, 18, VIEW.width - 36, VIEW.height - 36, 46); ctx.fill();
  ctx.fillStyle = "#79a86b";
  roundRect(ctx, 34, 34, VIEW.width - 68, VIEW.height - 68, 38); ctx.fill();
  ctx.fillStyle = "#86b877";
  roundRect(ctx, 120, 90, 720, 360, 60); ctx.fill();
  ctx.strokeStyle = "rgba(46, 92, 52, 0.5)";
  ctx.lineWidth = 2;
  for (const g of world.grass) {
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x - 3 * g.s, g.y - 7 * g.s);
    ctx.moveTo(g.x + 3, g.y);
    ctx.lineTo(g.x + 5 * g.s, g.y - 6 * g.s);
    ctx.stroke();
  }
  ctx.fillStyle = skyTint(time);
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawNode(ctx, node) {
  const { x, y } = node;
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath(); ctx.ellipse(x, y + 14, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (node.hp <= 0) {
    ctx.fillStyle = "#8a6a45";
    ctx.fillRect(x - 7, y + 4, 14, 8);
    return;
  }
  if (node.kind === "tree") {
    ctx.fillStyle = "#7a4a21";
    ctx.fillRect(x - 4, y - 4, 8, 20);
    ctx.fillStyle = "#2e6b34";
    ctx.beginPath(); ctx.arc(x, y - 18, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3c8543";
    ctx.beginPath(); ctx.arc(x - 9, y - 10, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 10, y - 12, 12, 0, Math.PI * 2); ctx.fill();
  } else if (node.kind === "rock") {
    ctx.fillStyle = "#9aa3ad";
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 12); ctx.lineTo(x - 9, y - 10); ctx.lineTo(x + 6, y - 14);
    ctx.lineTo(x + 16, y + 4); ctx.lineTo(x + 10, y + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c3cad2";
    ctx.beginPath(); ctx.moveTo(x - 9, y - 10); ctx.lineTo(x + 6, y - 14); ctx.lineTo(x + 2, y - 2); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = "#3f7d3a";
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8e6cc8";
    for (const [dx, dy] of [[-7, -4], [4, -8], [8, 3], [-3, 5], [0, -1]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (node.hp < node.maxHp) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(x - 14, y - 34, 28, 5);
    ctx.fillStyle = "#9be15d";
    ctx.fillRect(x - 13, y - 33, 26 * (node.hp / node.maxHp), 3);
  }
}

function drawBuilding(ctx, b, now) {
  if (b.kind === "wall") {
    ctx.fillStyle = "#6e4520";
    for (let i = -1; i <= 1; i++) ctx.fillRect(b.x + i * 11 - 4, b.y - 16, 8, 32);
    ctx.fillStyle = "#8a5a2b";
    ctx.fillRect(b.x - 18, b.y - 6, 36, 5);
    return;
  }
  ctx.fillStyle = "#5b4a38";
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 8, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4a21";
  ctx.save(); ctx.translate(b.x, b.y + 6); ctx.rotate(0.5); ctx.fillRect(-14, -3, 28, 6); ctx.restore();
  ctx.save(); ctx.translate(b.x, b.y + 6); ctx.rotate(-0.5); ctx.fillRect(-14, -3, 28, 6); ctx.restore();
  const flicker = Math.sin(now / 90 + b.x) * 3;
  ctx.fillStyle = "#f2762e";
  ctx.beginPath(); ctx.ellipse(b.x, b.y - 6 + flicker * 0.3, 10, 16 + flicker, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffc93c";
  ctx.beginPath(); ctx.ellipse(b.x, b.y - 3, 6, 10 + flicker * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.ellipse(b.x, b.y, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawPlayer(ctx, player, now) {
  const { x, y } = player;
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath(); ctx.ellipse(x, y + 16, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  const bob = Math.sin(player.walk) * 1.6;
  ctx.fillStyle = player.hurtFlash > 0 ? "#e4572e" : "#31572c";
  roundRect(ctx, x - 9, y - 8 + bob, 18, 22, 6); ctx.fill();
  ctx.fillStyle = "#f2c094";
  ctx.beginPath(); ctx.arc(x, y - 14 + bob, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#bc6c25";
  ctx.beginPath(); ctx.arc(x, y - 17 + bob, 8.5, Math.PI, Math.PI * 2); ctx.fill();
  const swingAngle = player.swing > 0 ? -0.9 + (1 - player.swing) * 1.5 : 0.5;
  ctx.save();
  ctx.translate(x + player.face * 10, y - 2 + bob);
  ctx.rotate(player.face * swingAngle);
  ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(player.face * 14, 8); ctx.stroke();
  ctx.fillStyle = "#cfd6dd";
  ctx.fillRect(player.face * 12 - 2, 2, 6, 9);
  ctx.restore();
  if (player.inv.torch > 0) {
    ctx.fillStyle = "#ffc93c";
    ctx.beginPath(); ctx.arc(x - player.face * 12, y - 16 + bob + Math.sin(now / 80) * 1.5, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWolf(ctx, wolf) {
  const { x, y, face } = wolf;
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath(); ctx.ellipse(x, y + 12, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2f36";
  ctx.beginPath(); ctx.ellipse(x, y, 20, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + face * 19, y - 5, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + face * 14, y - 12); ctx.lineTo(x + face * 18, y - 19); ctx.lineTo(x + face * 21, y - 11);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2b2f36"; ctx.lineWidth = 4;
  const step = Math.sin(wolf.leg) * 4;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 8); ctx.lineTo(x - 10 + step, y + 16);
  ctx.moveTo(x + 10, y + 8); ctx.lineTo(x + 10 - step, y + 16);
  ctx.stroke();
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.arc(x + face * 22, y - 6, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e4572e";
  ctx.fillRect(x + face * 26 - 2, y - 1, 4, 2);
}

const shade = document.createElement("canvas");
shade.width = VIEW.width;
shade.height = VIEW.height;

function drawDarkness(ctx, state) {
  const dark = darknessAt(state.time);
  if (dark <= 0) return;
  const sctx = shade.getContext("2d");
  sctx.save();
  sctx.clearRect(0, 0, VIEW.width, VIEW.height);
  sctx.fillStyle = `rgba(8, 12, 34, ${dark})`;
  sctx.fillRect(0, 0, VIEW.width, VIEW.height);
  sctx.globalCompositeOperation = "destination-out";
  const hole = (x, y, r, strength) => {
    const grad = sctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, `rgba(0,0,0,${strength})`);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    sctx.fillStyle = grad;
    sctx.beginPath(); sctx.arc(x, y, r, 0, Math.PI * 2); sctx.fill();
  };
  for (const b of state.world.buildings) if (b.kind === "campfire") hole(b.x, b.y, 190, 0.95);
  if (state.player.inv.torch > 0) hole(state.player.x, state.player.y, 130, 0.85);
  hole(state.player.x, state.player.y, 70, 0.5);
  sctx.restore();
  ctx.drawImage(shade, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const b of state.world.buildings) {
    if (b.kind !== "campfire") continue;
    const grad = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 90);
    grad.addColorStop(0, "rgba(255, 170, 60, 0.35)");
    grad.addColorStop(1, "rgba(255, 170, 60, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(b.x, b.y, 90, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function render(ctx, state, now) {
  drawIsland(ctx, state.world, state.time);
  const sorted = [...state.world.nodes].sort((a, b) => a.y - b.y);
  for (const node of sorted) drawNode(ctx, node);
  for (const b of state.world.buildings) drawBuilding(ctx, b, now);
  for (const wolf of state.wolves) drawWolf(ctx, wolf);
  drawPlayer(ctx, state.player, now);
  for (const p of state.world.particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  drawDarkness(ctx, state);
}
