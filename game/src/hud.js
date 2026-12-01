// DOM HUD: health and hunger bars, the day clock, inventory slots and messages.

import { ITEMS, RECIPES, phaseName } from "./config.js";

const el = (id) => document.getElementById(id);
let messageTimer = 0;

export function buildHud() {
  const inv = el("inventory");
  inv.innerHTML = "";
  for (const [id, item] of Object.entries(ITEMS)) {
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.id = `slot-${id}`;
    slot.innerHTML = `<span class="name">${item.name}</span><span>${item.icon}</span><span class="count">0</span>`;
    inv.appendChild(slot);
  }
  const list = el("recipes");
  list.innerHTML = "";
  for (const recipe of RECIPES) {
    const li = document.createElement("li");
    li.id = `recipe-${recipe.id}`;
    const cost = Object.entries(recipe.cost).map(([i, n]) => `${n} ${i}`).join(" + ");
    li.innerHTML = `<span><b>${recipe.key}</b> ${recipe.label}</span><span class="cost">${cost}</span>`;
    list.appendChild(li);
  }
}

export function say(text) {
  el("message").textContent = text;
  messageTimer = 6;
}

export function updateHud(state, dt) {
  const { player, day, time } = state;
  el("health-fill").style.width = `${Math.max(0, player.health)}%`;
  el("hunger-fill").style.width = `${Math.max(0, player.hunger)}%`;
  el("health-value").textContent = Math.ceil(Math.max(0, player.health));
  el("hunger-value").textContent = Math.ceil(Math.max(0, player.hunger));
  el("day-label").textContent = `Day ${day}`;
  el("phase-label").textContent = phaseName(time);
  el("clock-fill").style.width = `${time * 100}%`;
  for (const id of Object.keys(ITEMS)) {
    el(`slot-${id}`).querySelector(".count").textContent = player.inv[id];
  }
  for (const recipe of RECIPES) {
    const ready = Object.entries(recipe.cost).every(([i, n]) => player.inv[i] >= n);
    el(`recipe-${recipe.id}`).classList.toggle("ready", ready);
  }
  messageTimer -= dt;
  if (messageTimer <= 0) {
    el("message").textContent = state.wolves.length
      ? "Wolves! Stay near the fire, strike with the mouse."
      : "WASD move · E gather · Q eat · B craft panel · 1–4 build";
    messageTimer = 3;
  }
}

export function setBuildPanel(open) {
  el("build-panel").hidden = !open;
}

export function showOverlay(title, text) {
  const overlay = el("overlay");
  overlay.querySelector("h1").textContent = title;
  overlay.querySelector("p").textContent = text;
  overlay.querySelector(".start").textContent = "Press R to play again";
  overlay.hidden = false;
}

export function hideOverlay() {
  el("overlay").hidden = true;
}
