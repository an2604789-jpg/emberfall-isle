// Tiny WebAudio blips: no audio files, every sound is synthesized on the spot.

let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  gather() { tone(520, 0.09, "triangle", 0.07, 160); },
  build() { tone(180, 0.14, "square", 0.06, -60); tone(320, 0.1, "triangle", 0.05); },
  eat() { tone(300, 0.12, "sine", 0.08, 120); },
  hit() { tone(140, 0.12, "sawtooth", 0.07, -70); },
  hurt() { tone(110, 0.2, "sawtooth", 0.09, -50); },
  wolf() { tone(220, 0.35, "sawtooth", 0.05, 90); },
  dawn() { tone(392, 0.18, "sine", 0.06); setTimeout(() => tone(523, 0.22, "sine", 0.06), 140); },
};
