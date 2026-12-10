// Suara dibuat langsung dengan Web Audio: tidak ada file yang perlu diunduh.
let ctx = null, master = null, enabled = false;

function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Angin gunung: noise yang disaring, volumenya naik-turun pelan
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.2;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  noise.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  const wind = ctx.createGain();
  wind.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const depth = ctx.createGain();
  depth.gain.value = 0.08;
  lfo.connect(depth).connect(wind.gain);
  noise.connect(filter).connect(wind).connect(master);
  noise.start();
  lfo.start();
}

export function setSound(on) {
  if (on && !ctx) init();
  enabled = on;
  if (!ctx) return;
  ctx.resume();
  master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.25);
}

export function tick(freq = 1500, vol = 0.07) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.4, t + 0.06);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + 0.09);
}
