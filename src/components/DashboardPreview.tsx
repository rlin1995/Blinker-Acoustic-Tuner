import React from 'react';
import { ArrowLeft, ArrowRight, Play, Square, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SoundParams } from '../types';

interface DashboardPreviewProps {
  isPlaying: boolean;
  isLightActive: boolean;
  activeSide: 'left' | 'right' | 'both';
  setActiveSide: (side: 'left' | 'right' | 'both') => void;
  togglePlay: () => void;
  params: SoundParams;
}

export const DashboardPreview: React.FC<DashboardPreviewProps> = ({
  isPlaying,
  isLightActive,
  activeSide,
  setActiveSide,
  togglePlay,
  params,
}) => {
  const bpm = params.tempo;
  const cycleSec = (60 / bpm).toFixed(2);
  const duty = params.dutyCycle;
  const onTime = ((60 / bpm) * (duty / 100) * 1000).toFixed(0);
  const offTime = ((60 / bpm) * (1 - duty / 100) * 1000).toFixed(0);
  const lag = params.syncDelay;

  // Regulation Auditing
  const isTempoCompliant = bpm >= 60 && bpm <= 120;
  const isDutyCompliant = duty >= 35 && duty <= 65;
  const isSyncCompliant = Math.abs(lag) <= 50;
  
  const isFullyCompliant = isTempoCompliant && isDutyCompliant && isSyncCompliant;

  return (
    <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      {/* Glow lines backdrops */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-sky-500 to-indigo-600 opacity-80" />

      {/* Segment 1: Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase font-mono">
            INSTRUMENT CLUSTER / 虚拟仪表台
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">声光结合实时预览</p>
        </div>
        <div className="flex items-center gap-2">
          {isFullyCompliant ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 size={12} /> 符合全球法规要求 (GB/ECE/FMVSS)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
              <AlertTriangle size={12} /> 部分参数超出法规标准
            </span>
          )}
        </div>
      </div>

      {/* Segment 2: Visual Indicator Panel (Blinkers) */}
      <div className="bg-black/40 rounded-xl p-8 border border-zinc-850 flex flex-col items-center justify-center min-h-[160px] relative">
        <div className="flex items-center justify-between w-full max-w-sm gap-8 mb-4">
          
          {/* Left Arrow Blinker */}
          <button
            onClick={() => { setActiveSide('left'); if (isPlaying) togglePlay(); }}
            id="dash-left-indicator"
            className={`p-5 rounded-xl border flex flex-col items-center justify-center transition-all duration-150 ${
              activeSide === 'left' || activeSide === 'both'
                ? isLightActive
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.3)]'
                  : 'bg-emerald-950/10 border-emerald-900/40 text-emerald-900'
                : 'bg-zinc-900/30 border-transparent text-zinc-800 cursor-not-allowed'
            }`}
          >
            <ArrowLeft size={44} className={`stroke-[2.5] ${isLightActive && (activeSide === 'left' || activeSide === 'both') ? 'scale-110 transition-transform' : ''}`} />
            <span className="text-2xs font-bold font-mono mt-2 tracking-widest text-center">LEFT</span>
          </button>

          {/* Warning Double Flash / Hazard Actuator */}
          <button
            onClick={() => { setActiveSide('both'); if (isPlaying) togglePlay(); }}
            id="dash-hazard-button"
            className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
              activeSide === 'both'
                ? 'bg-red-500/10 border-red-500 text-red-500 active:bg-red-500/20'
                : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
            }`}
            title="危险报警双闪"
          >
            <AlertTriangle size={24} className={activeSide === 'both' && isLightActive ? 'animate-bounce' : 'rotate-180'} />
            <span className="text-3xs font-semibold mt-1">HAZARD</span>
          </button>

          {/* Right Arrow Blinker */}
          <button
            onClick={() => { setActiveSide('right'); if (isPlaying) togglePlay(); }}
            id="dash-right-indicator"
            className={`p-5 rounded-xl border flex flex-col items-center justify-center transition-all duration-150 ${
              activeSide === 'right' || activeSide === 'both'
                ? isLightActive
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.3)]'
                  : 'bg-emerald-950/10 border-emerald-900/40 text-emerald-900'
                : 'bg-zinc-900/30 border-transparent text-zinc-800 cursor-not-allowed'
            }`}
          >
            <ArrowRight size={44} className={`stroke-[2.5] ${isLightActive && (activeSide === 'right' || activeSide === 'both') ? 'scale-110 transition-transform' : ''}`} />
            <span className="text-2xs font-bold font-mono mt-2 tracking-widest text-center">RIGHT</span>
          </button>
        </div>

        {/* Sync Latency Wave Glow */}
        {isPlaying && (
          <div className="w-full max-w-xs flex flex-col items-center mt-3 border-t border-zinc-900/50 pt-3">
            <div className="flex justify-between w-full text-3xs font-mono text-zinc-500 mb-1">
              <span>视觉亮点 ON</span>
              <span>声学同步偏置: {lag > 0 ? `+${lag}ms (滞后)` : lag < 0 ? `${lag}ms (提前)` : '0ms (完美同步)'}</span>
            </div>
            
            <div className="w-full h-1.5 bg-zinc-900 border border-zinc-800 rounded-full relative overflow-hidden">
              {/* Sync line */}
              <div 
                className={`absolute top-0 bottom-0 w-3 rounded-full transition-transform duration-100 ${
                  isSyncCompliant ? 'bg-indigo-500' : 'bg-amber-500 animate-pulse'
                }`}
                style={{ 
                  left: '50%',
                  transform: `translateX(-50%) translateX(${lag * 1.5}px)`
                }}
              />
              <div className="absolute top-0 bottom-0 left-[50%] w-[1px] bg-zinc-700 dotted" />
            </div>
          </div>
        )}
      </div>

      {/* Segment 3: Play Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <button
          onClick={togglePlay}
          id="btn-main-playback"
          className={`col-span-1 md:col-span-2 py-4 px-6 rounded-xl flex items-center justify-center gap-3 font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-zinc-700 ${
            isPlaying
              ? 'bg-zinc-850 hover:bg-zinc-800 text-zinc-200 border border-zinc-700'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
          }`}
        >
          {isPlaying ? (
            <>
              <Square size={16} fill="white" /> Stop Testing / 停止测试
            </>
          ) : (
            <>
              <Play size={16} fill="white" /> Start Turn Signals / 开启转向灯
            </>
          )}
        </button>

        {/* Rapid Mode Selection */}
        <div className="col-span-1 flex items-center justify-between border border-zinc-800 bg-zinc-900/30 rounded-xl p-2.5">
          <span className="text-3xs font-mono text-zinc-500 uppercase tracking-wider ml-1.5 font-bold">方向切换:</span>
          <div className="flex gap-1">
            <button
              onClick={() => setActiveSide('left')}
              className={`px-3 py-1.5 rounded-lg text-2xs font-mono font-bold transition-all ${
                activeSide === 'left' ? 'bg-zinc-800 text-indigo-400 border border-zinc-700' : 'text-zinc-500 hover:bg-zinc-950 hover:text-zinc-300'
              }`}
            >
              左
            </button>
            <button
              onClick={() => setActiveSide('both')}
              className={`px-2.5 py-1.5 rounded-lg text-2xs font-mono font-bold transition-all ${
                activeSide === 'both' ? 'bg-zinc-800 text-red-400 border border-zinc-700' : 'text-zinc-500 hover:bg-zinc-950 hover:text-zinc-300'
              }`}
            >
              双闪
            </button>
            <button
              onClick={() => setActiveSide('right')}
              className={`px-3 py-1.5 rounded-lg text-2xs font-mono font-bold transition-all ${
                activeSide === 'right' ? 'bg-zinc-800 text-indigo-400 border border-zinc-700' : 'text-zinc-500 hover:bg-zinc-950 hover:text-zinc-300'
              }`}
            >
              右
            </button>
          </div>
        </div>
      </div>

      {/* Segment 4: Live Data Feeds */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/20 p-4 border border-zinc-905-not-real border-zinc-800/40 rounded-xl">
        <div className="flex flex-col">
          <span className="text-3xs text-zinc-500 font-mono font-bold">BPM 闪烁节奏</span>
          <span className="text-base font-bold font-mono text-indigo-400 mt-0.5">{bpm} <span className="text-4xs text-zinc-600 font-light">次/分</span></span>
          <span className={`text-4xs font-semibold uppercase mt-0.5 ${isTempoCompliant ? 'text-indigo-400' : 'text-red-500 font-bold'}`}>
            {isTempoCompliant ? 'GB/ECE 合格' : '不合规'}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-3xs text-zinc-500 font-mono font-bold">CYCLE 单周期时长</span>
          <span className="text-base font-bold font-mono text-zinc-300 mt-0.5">{cycleSec} <span className="text-4xs text-zinc-600 font-light">秒</span></span>
          <span className="text-4xs text-zinc-500 mt-0.5 font-mono">F = {(1 / parseFloat(cycleSec)).toFixed(2)} Hz</span>
        </div>
        <div className="flex flex-col">
          <span className="text-3xs text-zinc-500 font-mono font-bold">DUTY 亮灭占空比</span>
          <span className="text-base font-bold font-mono text-zinc-300 mt-0.5">{duty}%</span>
          <span className={`text-4xs font-semibold uppercase mt-0.5 ${isDutyCompliant ? 'text-indigo-400' : 'text-red-500 font-bold'}`}>
            {isDutyCompliant ? 'FMVSS 合格' : '不合规'}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-3xs text-zinc-500 font-mono font-bold">ACTIVE-ON 每次亮起</span>
          <span className="text-base font-bold font-mono text-zinc-300 mt-0.5">{onTime} <span className="text-4xs text-zinc-600 font-light">毫秒</span></span>
          <span className="text-4xs text-zinc-500 mt-0.5 font-mono">OFF: {offTime} ms</span>
        </div>
      </div>

      {/* Compliance Box Breakdown */}
      {!isFullyCompliant && (
        <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2.5">
          <AlertTriangle size={15} className="text-amber-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h4 className="text-2xs font-bold text-amber-400 font-mono">REGULATORY ANOMALIES DETECTED / 法规不合规条款:</h4>
            <ul className="list-disc pl-3.5 mt-0.5 text-3xs text-slate-400 space-y-0.5 font-mono">
              {!isTempoCompliant && (
                <li>闪烁频率：输入 {bpm} BPM（法规规定 60 - 120 BPM。过低无法快速警示，过高引发晕厥或熔接错误）</li>
              )}
              {!isDutyCompliant && (
                <li>亮灭占空比：输入 {duty}%（法规规定 35% - 65%。过高或过低导致闪光和熄灭无法被可靠识别）</li>
              )}
              {!isSyncCompliant && (
                <li>声光非同步：输入 {lag} ms 偏差（业界标准差要求 &lt; ±50ms，以防驾驶员声光错觉，特别是结合转向提示和ADAS联动）</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
