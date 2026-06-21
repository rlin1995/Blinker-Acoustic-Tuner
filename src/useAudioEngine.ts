import { useState, useEffect, useRef } from 'react';
import { SoundParams, ClickParams, CabinNoise } from './types';
import { playClickSound, createNoiseBuffer } from './utils/audioSynthesizer';

export function useAudioEngine(params: SoundParams, selectedCabinId: CabinNoise['id']) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLightActive, setIsLightActive] = useState(false);
  const [activeSide, setActiveSide] = useState<'left' | 'right' | 'both'>('left');
  
  // Audio nodes references
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  const humGainRef = useRef<GainNode | null>(null);
  const windGainRef = useRef<GainNode | null>(null);
  
  // Sound loop timing references
  const nextCycleTimeRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  
  // Synchronized parameter references to prevent useEffect closure staling
  const paramsRef = useRef<SoundParams>(params);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  // Audio Context Laziness Creator
  const initAudioCtx = () => {
    if (!audioCtxRef.current) {
      // Standard browser AudioContext
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Create master gain and connect to destination
      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0.8, ctx.currentTime);
      mainGain.connect(ctx.destination);
      mainGainRef.current = mainGain;

      // Create Cabin Noise nodes
      setupCabinNoiseNodes(ctx, mainGain);
    }
    
    // Resume context if suspended (browser security blocks autoplay)
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Setup background cabin noise generators
  const setupCabinNoiseNodes = (ctx: AudioContext, destination: AudioNode) => {
    // 1. Wind noise (Pink/White noise with moderate bandpass filtered sweeps)
    const windSource = ctx.createBufferSource();
    windSource.buffer = createNoiseBuffer(ctx, 4); // 4-second random white noise
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(450, ctx.currentTime);
    windFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.0, ctx.currentTime); // start silent

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(destination);
    
    try {
      windSource.start();
    } catch (e) {
      console.warn("Wind noise failed to auto-start", e);
    }
    windGainRef.current = windGain;

    // 2. Engine Hum (Low pitch engine hum combining multi oscillators playing low notes)
    const oscs: OscillatorNode[] = [];
    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.0, ctx.currentTime); // start silent

    const frequencies = [52.4, 104.8, 157.2]; // low rumbling frequencies (G1, G2, D3 harmonics)
    frequencies.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.12 / (idx + 1), ctx.currentTime);
      
      osc.connect(oscGain);
      oscGain.connect(humGain);
      oscs.push(osc);
      
      try {
        osc.start();
      } catch (e) {
        console.warn("Hum osc failed to start", e);
      }
    });

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.setValueAtTime(100, ctx.currentTime); // filter out buzzing, leaving heavy hum
    humFilter.Q.setValueAtTime(1.0, ctx.currentTime);

    humGain.connect(humFilter);
    humFilter.connect(destination);
    humGainRef.current = humGain;
  };

  // Dynamically update Cabin Noise gains when selection of cabin or params changes
  useEffect(() => {
    if (!audioCtxRef.current) return;
    
    let humVol = 0;
    let windVol = 0;

    switch (selectedCabinId) {
      case 'ev':
        humVol = 0.05; // tiny EV motor hum
        windVol = 0.04; // low tyre noise
        break;
      case 'ice_city':
        humVol = 0.25; // standard idle engine hum
        windVol = 0.08; // moderate wind
        break;
      case 'ice_highway':
        humVol = 0.45; // high rpm engine sound
        windVol = 0.35; // loud wind rushing
        break;
      case 'silent':
      default:
        humVol = 0;
        windVol = 0;
        break;
    }

    const t = audioCtxRef.current.currentTime;
    humGainRef.current?.gain.exponentialRampToValueAtTime(Math.max(0.0001, humVol), t + 0.5);
    windGainRef.current?.gain.exponentialRampToValueAtTime(Math.max(0.0001, windVol), t + 0.5);
  }, [selectedCabinId, isPlaying]); // adjust when active or changing scene

  // Scheduler logic
  const scheduleLookahead = () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const currentTime = ctx.currentTime;
    
    // Lookahead window is 100ms.
    // While the scheduled schedule-head is within the next window, schedule full turn-signal cycles.
    while (nextCycleTimeRef.current < currentTime + 0.1) {
      const p = paramsRef.current;
      const cycleDuration = 60 / p.tempo;
      const startTime = nextCycleTimeRef.current;

      // Scheduling Audio Clicks
      const audioDelay = p.syncDelay / 100; // fractional sync delay (scaled for aesthetic responsiveness)
      
      // TICK (ON) click scheduling (at beginning of active light cycle)
      const tickAbsoluteTime = startTime + (audioDelay > 0 ? audioDelay : 0);
      playClickSound(ctx, tickAbsoluteTime, p.tick, mainGainRef.current!);
      
      // TOCK (OFF) click scheduling (at active-to-inactive dutycycle transition)
      const activeDuration = cycleDuration * (p.dutyCycle / 100);
      const tockAbsoluteTime = startTime + activeDuration + (audioDelay > 0 ? audioDelay : 0);
      playClickSound(ctx, tockAbsoluteTime, p.tock, mainGainRef.current!);

      // Synchronizing Visuals:
      // Since Audio play triggers are relative to startTimes, let's schedule corresponding state updates
      // for the green graphical dashboard arrows! This handles earlier/later audio-light offsets wonderfully.
      
      // Time until the next turn signal starts
      const timeUntilStartMs = (startTime - currentTime) * 1000;
      const timeUntilEndMs = (startTime + activeDuration - currentTime) * 1000;

      // Standard Javascript timers for React state changes
      setTimeout(() => {
        setIsLightActive(true);
      }, Math.max(0, timeUntilStartMs));

      setTimeout(() => {
        setIsLightActive(false);
      }, Math.max(0, timeUntilEndMs));

      // Advance schedule head
      nextCycleTimeRef.current += cycleDuration;
    }
  };

  // Start / Stop controlling
  const togglePlay = () => {
    initAudioCtx(); // instantiate lazy AudioContext on click

    if (isPlaying) {
      // STOP
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setIsPlaying(false);
      setIsLightActive(false);
      
      // Mute cabin noise instantly when stopping
      const ctx = audioCtxRef.current;
      if (ctx) {
        humGainRef.current?.gain.setValueAtTime(0, ctx.currentTime);
        windGainRef.current?.gain.setValueAtTime(0, ctx.currentTime);
      }
    } else {
      // START
      setIsPlaying(true);
      const ctx = audioCtxRef.current!;
      nextCycleTimeRef.current = ctx.currentTime + 0.05;
      
      // Warm up cabin noise
      const t = ctx.currentTime;
      let humVol = 0; let windVol = 0;
      if (selectedCabinId === 'ev') { humVol = 0.05; windVol = 0.04; }
      else if (selectedCabinId === 'ice_city') { humVol = 0.25; windVol = 0.08; }
      else if (selectedCabinId === 'ice_highway') { humVol = 0.45; windVol = 0.35; }
      humGainRef.current?.gain.setValueAtTime(humVol, t);
      windGainRef.current?.gain.setValueAtTime(windVol, t);

      // Run scheduler immediately, and periodically every 50ms
      scheduleLookahead();
      timerRef.current = window.setInterval(scheduleLookahead, 50);
    }
  };

  const manualClickPlay = (type: 'tick' | 'tock') => {
    initAudioCtx();
    const ctx = audioCtxRef.current!;
    const p = paramsRef.current;
    
    // flash light briefly in sync with manual audition
    setIsLightActive(true);
    setTimeout(() => setIsLightActive(false), p.tick.duration);

    playClickSound(ctx, ctx.currentTime, type === 'tick' ? p.tick : p.tock, mainGainRef.current!);
  };

  // Clean elements on destruction
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      // close audio engine if initialized
      audioCtxRef.current?.close();
    };
  }, []);

  return {
    isPlaying,
    isLightActive,
    activeSide,
    setActiveSide,
    togglePlay,
    manualClickPlay,
    audioCtx: audioCtxRef.current,
  };
}
