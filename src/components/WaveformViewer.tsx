import React, { useState } from 'react';
import { ClickParams } from '../types';
import { Volume2, Activity, Zap } from 'lucide-react';

interface WaveformViewerProps {
  tickParams: ClickParams;
  tockParams: ClickParams;
  manualClickPlay: (type: 'tick' | 'tock') => void;
}

export const WaveformViewer: React.FC<WaveformViewerProps> = ({
  tickParams,
  tockParams,
  manualClickPlay,
}) => {
  const [activeTab, setActiveTab] = useState<'tick' | 'tock'>('tick');
  const params = activeTab === 'tick' ? tickParams : tockParams;

  // Render SVG representation of the ADSR envelope
  // Scale timelines for display (total display width 300px, height 120px)
  // Approximate total timeline:
  // Attack (max 50ms) + Decay (max 100ms) + Sustain period (max 150ms) + Release (max 150ms)
  // Let's standardise the horizontal axis to 400ms total
  const totalDisplayMs = 350;
  const hScale = 300 / totalDisplayMs; // px per ms
  const vScale = 100; // px for volume (0 to 1)

  const aMs = params.attack * 1000;
  const dMs = params.decay * 1000;
  const durationMs = params.duration;
  const sLevel = params.sustain;
  const rMs = params.release * 1000;

  // Points coordinates (X, Y) relative to SVG box (360x130)
  // Margin-left: 20px, Margin-top: 15px
  const startX = 20;
  const startY = 115;

  const attackX = startX + (aMs * hScale);
  const attackY = startY - (vScale * params.volume);

  const decayX = attackX + (dMs * hScale);
  const decayY = startY - (vScale * params.volume * sLevel);

  // sustain continues until duration of sound
  const sustainX = startX + (durationMs * hScale);
  const sustainY = decayY; // remains at sustain level

  const releaseX = sustainX + (rMs * hScale);
  const releaseY = startY; // drops back to 0

  // SVG Path build
  const adsrPath = `
    M ${startX} ${startY}
    L ${attackX} ${attackY}
    L ${decayX} ${decayY}
    L ${sustainX} ${sustainY}
    L ${releaseX} ${releaseY}
  `;

  return (
    <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase font-mono">
            ENVELOPE TUNER / 声学包络调谐
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">嘀、哒双音包络与波形特性</p>
        </div>
        <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-850/80">
          <button
            onClick={() => setActiveTab('tick')}
            className={`px-3 py-1 rounded-md text-2xs font-bold font-mono transition-all cursor-pointer ${
              activeTab === 'tick'
                ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            "嘀" (Tick - 亮起音)
          </button>
          <button
            onClick={() => setActiveTab('tock')}
            className={`px-3 py-1 rounded-md text-2xs font-bold font-mono transition-all cursor-pointer ${
              activeTab === 'tock'
                ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            "哒" (Tock - 熄灭音)
          </button>
        </div>
      </div>

      <div className="bg-black/40 rounded-xl p-4 border border-zinc-850/50 relative">
        {/* SVG ADSR Plot */}
        <div className="w-full h-[150px] relative">
          <svg className="w-full h-full" viewBox="0 0 360 135" preserveAspectRatio="none">
            {/* Grid Lines */}
            <line x1="20" y1="15" x2="340" y2="15" stroke="#27272a" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="20" y1="65" x2="340" y2="65" stroke="#27272a" strokeWidth="0.5" strokeDasharray="3 3" />
            <line x1="20" y1="115" x2="340" y2="115" stroke="#3f3f46" strokeWidth="1" />
            
            {/* Left bound guideline */}
            <line x1="20" y1="15" x2="20" y2="115" stroke="#3f3f46" strokeWidth="1" />

            {/* Time markers on temporal axis */}
            <text x="20" y="128" className="text-4xs fill-zinc-650-not-real fill-zinc-500 font-mono" textAnchor="middle">0ms</text>
            <text x="120" y="128" className="text-4xs fill-zinc-650-not-real fill-zinc-500 font-mono" textAnchor="middle">100ms</text>
            <text x="220" y="128" className="text-4xs fill-zinc-650-not-real fill-zinc-500 font-mono" textAnchor="middle">200ms</text>
            <text x="320" y="128" className="text-4xs fill-zinc-650-not-real fill-zinc-500 font-mono" textAnchor="middle">300ms</text>

            {/* Envelope path area fill */}
            <path
              d={`${adsrPath} L ${releaseX} ${startY} Z`}
              fill={activeTab === 'tick' ? 'url(#indigo-gradient)' : 'url(#violet-gradient)'}
              opacity="0.15"
            />

            {/* Envelope path line */}
            <path
              d={adsrPath}
              fill="none"
              stroke={activeTab === 'tick' ? '#6366f1' : '#8b5cf6'}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Joint points (Interactive Nodes visualiser) */}
            <circle cx={attackX} cy={attackY} r="4" fill={activeTab === 'tick' ? '#818cf8' : '#a78bfa'} />
            <circle cx={decayX} cy={decayY} r="4" fill={activeTab === 'tick' ? '#818cf8' : '#a78bfa'} />
            <circle cx={sustainX} cy={sustainY} r="4" fill={activeTab === 'tick' ? '#818cf8' : '#a78bfa'} />
            <circle cx={releaseX} cy={releaseY} r="4" fill={activeTab === 'tick' ? '#818cf8' : '#a78bfa'} />

            {/* Gradients declarations */}
            <defs>
              <linearGradient id="indigo-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="violet-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          
          {/* Legend tags */}
          <div className="absolute top-2 left-6 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${activeTab === 'tick' ? 'bg-indigo-500' : 'bg-violet-500'}`} />
            <span className="text-4xs font-mono text-zinc-400 uppercase tracking-widest">
              {activeTab === 'tick' ? '"嘀" (TICK) - 起振响度' : '"哒" (TOCK) - 回弹衰落'}
            </span>
          </div>
        </div>

        {/* Dynamic Wave type visual badge */}
        <div className="mt-2 flex items-center justify-between text-3xs font-mono border-t border-zinc-900/60 pt-3">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">合成波形:</span>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 uppercase font-semibold">
              {params.waveType}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">截止滤波:</span>
            <span className="text-zinc-300 font-bold">{params.cutoffFreq} Hz</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Zap size={10} className="text-indigo-400" />
            <span>衰减期(D): {(params.decay * 1000).toFixed(0)} ms</span>
          </div>
        </div>
      </div>

      {/* Manual Listen Trigger Board */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          onClick={() => manualClickPlay('tick')}
          id="btn-audition-tick"
          className="py-2.5 px-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-indigo-400 hover:border-indigo-500/40 text-2xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Volume2 size={13} /> 单独试听: "嘀" (TICK ON)
        </button>
        <button
          onClick={() => manualClickPlay('tock')}
          id="btn-audition-tock"
          className="py-2.5 px-3 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-violet-400 hover:border-violet-500/40 text-2xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Volume2 size={13} /> 单独试听: "哒" (TOCK OFF)
        </button>
      </div>

      {/* Technical parameters guide description */}
      <div className="mt-4 bg-zinc-950/20 p-3 rounded-xl border border-zinc-900/60 text-3xs text-zinc-400 leading-relaxed font-mono">
        <div className="font-bold text-zinc-355-not-real text-zinc-300 mb-0.5 uppercase flex items-center gap-1">
          <Activity size={10} className="text-indigo-500" /> Web Audition Details / 声学设计依据:
        </div>
        依据《汽车转向灯提示音设计规范》：音色主要取决于基频和谐音混合度。
        <strong> 奔驰</strong>使用纯净正弦波模拟高端平静声学；
        <strong> 宝马与丰田</strong>则通过一定比例的噪声（Noise Mix）和高频截止滤波器来丰富敲击质感，完美重现物理机械接触。
      </div>
    </div>
  );
};
