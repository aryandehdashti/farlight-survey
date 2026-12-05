export function createAudioSystem() {
  return {
    context: null,
    master: null,
    engineOsc: null,
    engineGain: null,
    padGain: null,
    muted: false,
  };
}

export function ensureAudioStarted(audio) {
  if (audio.context) {
    if (audio.context.state === 'suspended') audio.context.resume();
    return;
  }
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const master = context.createGain();
  master.gain.value = audio.muted ? 0 : 0.42;
  master.connect(context.destination);

  const engineOsc = context.createOscillator();
  engineOsc.type = 'sawtooth';
  engineOsc.frequency.value = 46;
  const engineFilter = context.createBiquadFilter();
  engineFilter.type = 'lowpass';
  engineFilter.frequency.value = 240;
  const engineGain = context.createGain();
  engineGain.gain.value = 0;
  engineOsc.connect(engineFilter).connect(engineGain).connect(master);
  engineOsc.start();

  const padGain = context.createGain();
  padGain.gain.value = 0.018;
  padGain.connect(master);
  for (const [frequency, type] of [[110, 'sine'], [164.8, 'triangle'], [220.4, 'sine']]) {
    const padOsc = context.createOscillator();
    padOsc.type = type;
    padOsc.frequency.value = frequency;
    padOsc.connect(padGain);
    padOsc.start();
  }

  Object.assign(audio, { context, master, engineOsc, engineGain, padGain });
}

export function setEngineThrust(audio, thrust) {
  if (!audio.context || !audio.engineGain) return;
  const now = audio.context.currentTime;
  audio.engineGain.gain.setTargetAtTime(Math.min(0.11, thrust * 0.11), now, 0.055);
  audio.engineOsc.frequency.setTargetAtTime(43 + thrust * 48, now, 0.07);
}

export function playScanChirp(audio) {
  if (!audio.context || audio.muted) return;
  const now = audio.context.currentTime;
  const osc = audio.context.createOscillator();
  const gain = audio.context.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(1380, now + 0.42);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  osc.connect(gain).connect(audio.master);
  osc.start(now);
  osc.stop(now + 0.58);
}

export function playDiscoveryChime(audio, rare = false) {
  if (!audio.context || audio.muted) return;
  const now = audio.context.currentTime;
  const notes = rare ? [392, 523.25, 659.25, 784] : [440, 554.37, 659.25];
  notes.forEach((frequency, index) => {
    const osc = audio.context.createOscillator();
    const gain = audio.context.createGain();
    const at = now + index * 0.085;
    osc.type = 'triangle';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.07, at + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
    osc.connect(gain).connect(audio.master);
    osc.start(at);
    osc.stop(at + 0.55);
  });
}

export function playHazardAlarm(audio) {
  if (!audio.context || audio.muted) return;
  const now = audio.context.currentTime;
  const osc = audio.context.createOscillator();
  const gain = audio.context.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.setValueAtTime(150, now + 0.12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  osc.connect(gain).connect(audio.master);
  osc.start(now);
  osc.stop(now + 0.3);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master && audio.context) {
    audio.master.gain.setTargetAtTime(audio.muted ? 0 : 0.42, audio.context.currentTime, 0.04);
  }
  return audio.muted;
}
