/**
 * Relaxing Ambient Sound Synthesizer using Web Audio API
 * Generates natural sounds (Rain, Ocean Waves, Stream, Forest Breeze) procedurally.
 * No external MP3 downloads or network dependencies required.
 */

let audioCtx: AudioContext | null = null;
let currentSourceNode: AudioNode | null = null;
let currentGainNode: GainNode | null = null;
let isAudioPlaying = false;
let currentSoundType: 'rain' | 'ocean' | 'breeze' | 'river' | 'none' = 'none';

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function stopAmbientSound() {
  if (currentGainNode && audioCtx) {
    try {
      currentGainNode.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
      setTimeout(() => {
        if (currentSourceNode) {
          try {
            (currentSourceNode as any).stop?.();
            currentSourceNode.disconnect();
          } catch {
            // ignore
          }
          currentSourceNode = null;
        }
      }, 900);
    } catch {
      // ignore
    }
  }
  isAudioPlaying = false;
  currentSoundType = 'none';
}

export function playAmbientSound(type: 'rain' | 'ocean' | 'breeze' | 'river', volume: number = 0.3) {
  const ctx = getAudioContext();
  stopAmbientSound();

  const bufferSize = 2 * ctx.sampleRate;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);

  // Generate pink/brown noise for natural sound
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    output[i] *= 0.11; // scale down
    b6 = white * 0.115926;
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;
  whiteNoise.loop = true;

  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);

  if (type === 'rain') {
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume * 0.7, ctx.currentTime + 1.2);
  } else if (type === 'ocean') {
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);
    filter.Q.setValueAtTime(1.2, ctx.currentTime);

    // Create wave modulation with an LFO
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // slow wave cycle
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.2, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();

    gain.gain.linearRampToValueAtTime(volume * 0.8, ctx.currentTime + 1.2);
  } else if (type === 'breeze') {
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume * 0.5, ctx.currentTime + 1.5);
  } else if (type === 'river') {
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, ctx.currentTime);
    filter.Q.setValueAtTime(0.9, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume * 0.6, ctx.currentTime + 1.2);
  }

  whiteNoise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  whiteNoise.start();
  currentSourceNode = whiteNoise;
  currentGainNode = gain;
  isAudioPlaying = true;
  currentSoundType = type;
}

export function getCurrentSoundState() {
  return { isAudioPlaying, currentSoundType };
}
