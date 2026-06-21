import { SoundParams, ClickParams } from '../types';

/**
 * Creates a white noise buffer of the specified duration.
 */
export function createNoiseBuffer(audioCtx: BaseAudioContext, durationSecs: number): AudioBuffer {
  const bufferSize = audioCtx.sampleRate * durationSecs;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Encodes an AudioBuffer into standard 16-bit Stereo PCM WAV file blob.
 */
export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // 1 = Raw PCM
  const bitDepth = 16;
  const resultChanData: Float32Array[] = [];
  
  for (let i = 0; i < numOfChan; i++) {
    resultChanData.push(buffer.getChannelData(i));
  }

  let length = resultChanData[0].length * numOfChan * (bitDepth / 8);
  const bufferHeader = new ArrayBuffer(44 + length);
  const view = new DataView(bufferHeader);

  /* RIFF identifier */
  writeString(view, 0, 'RIFF');
  /* file length */
  view.setUint32(4, 36 + length, true);
  /* RIFF type */
  writeString(view, 8, 'WAVE');
  /* format chunk identifier */
  writeString(view, 12, 'fmt ');
  /* format chunk length */
  view.setUint32(16, 16, true);
  /* sample format (raw) */
  view.setUint16(20, format, true);
  /* channel count */
  view.setUint16(22, numOfChan, true);
  /* sample rate */
  view.setUint32(24, sampleRate, true);
  /* byte rate (sample rate * block align) */
  view.setUint32(28, sampleRate * numOfChan * (bitDepth / 8), true);
  /* block align (channel count * bytes per sample) */
  view.setUint16(32, numOfChan * (bitDepth / 8), true);
  /* bits per sample */
  view.setUint16(34, bitDepth, true);
  /* data chunk identifier */
  writeString(view, 36, 'data');
  /* chunk length */
  view.setUint32(40, length, true);

  // Write PCM audio data
  let offset = 44;
  const channels = resultChanData;
  const sampleLength = channels[0].length;
  
  for (let i = 0; i < sampleLength; i++) {
    for (let channel = 0; channel < numOfChan; channel++) {
      let sample = channels[channel][i];
      // Clamp to float bounds
      sample = Math.max(-1, Math.min(1, sample));
      // Scale to 16-bit integer
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      view.setInt16(offset, intSample, true);
      offset += 2;
    }
  }

  return new Blob([view], { type: 'audio/wav' });
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Synthesizes a single designated "click" sound (Tick or Tock) using Web Audio nodes.
 */
export function playClickSound(
  ctx: BaseAudioContext,
  time: number,
  params: ClickParams,
  destination: AudioNode
) {
  // 1. Output Group Gain Node to control note volume
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0, time);
  clickGain.connect(destination);

  // Apply ADSR curve to Group Gain
  const peakVolume = params.volume;
  const attackTime = params.attack;       // ADSR parameters
  const decayTime = params.decay;
  const sustainLevel = params.sustain;
  const releaseTime = params.release;
  const durationSec = params.duration / 1000;

  // We shape the envelope using high-grade scheduling
  clickGain.gain.linearRampToValueAtTime(peakVolume, time + attackTime);
  clickGain.gain.setValueAtTime(peakVolume, time + attackTime);
  clickGain.gain.exponentialRampToValueAtTime(
    Math.max(0.001, peakVolume * sustainLevel), 
    time + attackTime + decayTime
  );

  // Set the end of the tone (duration) and initiate release ramp
  const toneEnd = time + durationSec;
  clickGain.gain.setValueAtTime(Math.max(0.001, peakVolume * sustainLevel), toneEnd);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, toneEnd + releaseTime);

  // 2. Base Oscillator (the main pitch)
  const osc = ctx.createOscillator();
  osc.type = params.waveType;
  osc.frequency.setValueAtTime(params.baseFrequency, time);
  
  // Connect through filter
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(params.cutoffFreq, time);
  filter.Q.setValueAtTime(2.0, time); // slightly resonant for crisp click

  osc.connect(filter);
  filter.connect(clickGain);
  osc.start(time);
  osc.stop(toneEnd + releaseTime + 0.1);

  // 3. Metallic Harmonics (Multi-tone overlays to simulate metallic dashboard casing)
  if (params.metallicMix > 0) {
    const harmonics = [1.4, 2.1, 2.6, 3.1]; // non-octave dissonant resonances
    harmonics.forEach((multiplier, idx) => {
      const harmOsc = ctx.createOscillator();
      harmOsc.type = 'sine'; // metallic resonances are usually simple overtones
      harmOsc.frequency.setValueAtTime(params.baseFrequency * multiplier, time);
      
      const harmGain = ctx.createGain();
      // Level of harmonics is proportional to base pitch, and metallicMix setting
      const relativeVol = (0.2 / (idx + 1)) * params.metallicMix;
      harmGain.gain.setValueAtTime(relativeVol, time);
      harmGain.gain.linearRampToValueAtTime(0.0001, toneEnd); // Decay down fast

      harmOsc.connect(harmGain);
      harmGain.connect(filter);
      harmOsc.start(time);
      harmOsc.stop(toneEnd + 0.05);
    });
  }

  // 4. White noise friction burst (simulates physical contact spring / magnetic click)
  if (params.noiseMix > 0) {
    // Noise buffer source running only for a brief fraction of time
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = createNoiseBuffer(ctx, 0.5); // 0.5s pre-rendered is enough for click

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    // Noise is usually high frequency clicking friction
    noiseFilter.frequency.setValueAtTime(2500, time);
    noiseFilter.Q.setValueAtTime(1.5, time);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(params.noiseMix * 0.8, time);
    // Transient decay (very short click transient, i.e., 15-25ms)
    const noiseTransientEnd = time + Math.min(0.025, durationSec * 0.5);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, noiseTransientEnd);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(clickGain); // Route noise inside the master note gain for envelope containment
    noiseSource.start(time);
    noiseSource.stop(noiseTransientEnd + 0.05);
  }
}

/**
 * Renders turn signal noise streams into an AudioBuffer using OfflineAudioContext.
 * Generates an exportable file containing full audio clip.
 */
export async function renderExportWav(
  params: SoundParams,
  format: 'single' | 'loop'
): Promise<Blob> {
  const sampleRate = 44100;
  
  // Determine duration. 
  // 'single' consists of 1 cycle (1 tick + 1 tock).
  // 'loop' consists of 8 full cycles (provides a functional audio clip for design auditing).
  const bpm = params.tempo;
  const cycleDurationSec = 60 / bpm;
  const cyclesToRender = format === 'single' ? 1 : 8;
  const totalDurationSec = cycleDurationSec * cyclesToRender;

  const offlineCtx = new OfflineAudioContext(2, sampleRate * totalDurationSec, sampleRate);

  // Master output limiter
  const masterLimiter = offlineCtx.createDynamicsCompressor();
  masterLimiter.threshold.setValueAtTime(-1.0, 0);
  masterLimiter.knee.setValueAtTime(10, 0);
  masterLimiter.ratio.setValueAtTime(12, 0);
  masterLimiter.attack.setValueAtTime(0.003, 0);
  masterLimiter.release.setValueAtTime(0.05, 0);
  masterLimiter.connect(offlineCtx.destination);

  // Run scheduler loop for rendering
  for (let c = 0; c < cyclesToRender; c++) {
    const cycleStartTime = c * cycleDurationSec;

    // Synchronize light and sound with syncDelay
    // (A positive delay means sound is LATER, so delay is added to playClick time.
    // A negative delay means sound is EARLIER, we add delay to light timing which means subtraction in audio timing)
    const delaySec = params.syncDelay / 1000;
    
    // Tick at start of cycle
    const tickTime = cycleStartTime + (delaySec > 0 ? delaySec : 0);
    playClickSound(offlineCtx, tickTime, params.tick, masterLimiter);

    // Tock at duty-cycle offset
    const dutyCycleFraction = params.dutyCycle / 100;
    const tockTime = cycleStartTime + (cycleDurationSec * dutyCycleFraction) + (delaySec > 0 ? delaySec : 0);
    playClickSound(offlineCtx, tockTime, params.tock, masterLimiter);
  }

  const renderedBuffer = await offlineCtx.startRendering();
  return audioBufferToWav(renderedBuffer);
}
