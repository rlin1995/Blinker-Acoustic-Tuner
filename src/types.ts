export type WaveType = 'sine' | 'triangle' | 'square' | 'sawtooth';

export interface ClickParams {
  baseFrequency: number;       // 500Hz - 3000Hz
  duration: number;            // Click duration (ms), 10ms - 200ms
  waveType: WaveType;          // Waveform
  attack: number;              // ADSR Attack (s), 0.001 - 0.05
  decay: number;               // ADSR Decay (s), 0.005 - 0.1
  sustain: number;             // ADSR Sustain level, 0 - 0.5
  release: number;             // ADSR Release (s), 0.005 - 0.15
  noiseMix: number;            // 0 - 1 (noise transient level)
  metallicMix: number;         // 0 - 1 (harmonic overtone level)
  cutoffFreq: number;          // Low-pass filter cutoff, 1000Hz - 10000Hz
  volume: number;              // Individual gain, 0 - 1
}

export interface SoundParams {
  tempo: number;               // Blinks per minute (BPM), 60 - 240
  dutyCycle: number;           // Percent of active light, 35% - 65%
  syncDelay: number;            // Delay between light and sound (ms), -100ms to 100ms
  tick: ClickParams;           // Turn-on click sound
  tock: ClickParams;           // Turn-off click sound
}

export interface Preset {
  id: string;
  name: string;
  chineseName: string;
  description: string;
  params: SoundParams;
}

export interface CabinNoise {
  id: 'silent' | 'ev' | 'ice_city' | 'ice_highway';
  name: string;
  engineHum: number; // Low frequency hum gain (0-1)
  windNoise: number; // White/Pink noise filter gain (0-1)
  description: string;
}
