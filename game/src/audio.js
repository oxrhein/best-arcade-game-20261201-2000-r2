// Small WebAudio sounds, made from oscillators only: no audio files, no network.
// The context is built on the first gesture, so a silent screenshot never complains.
let context = null;
let muted = false;

function ensure() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  } catch {
    return null;
  }
  return context;
}

export function unlockAudio() {
  const audio = ensure();
  if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
}

function tone(frequency, seconds, type, gainValue, slideTo) {
  if (muted) return;
  const audio = ensure();
  if (!audio) return;
  try {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + seconds);
    gain.gain.setValueAtTime(gainValue, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + seconds);
  } catch {
    // Audio is decoration: a failure never stops the game.
  }
}

export function soundPickup(risk) {
  tone(risk ? 987 : 880, 0.12, 'sine', 0.12);
  if (risk) tone(1318, 0.16, 'sine', 0.1);
}

export function soundBurn() {
  tone(320, 0.22, 'sawtooth', 0.07, 90);
}

export function soundHit() {
  tone(160, 0.35, 'square', 0.12, 55);
}

export function soundWave() {
  tone(523, 0.1, 'triangle', 0.1);
  setTimeout(() => tone(659, 0.1, 'triangle', 0.1), 90);
  setTimeout(() => tone(784, 0.16, 'triangle', 0.1), 180);
}

export function soundOver() {
  tone(392, 0.5, 'triangle', 0.1, 98);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
