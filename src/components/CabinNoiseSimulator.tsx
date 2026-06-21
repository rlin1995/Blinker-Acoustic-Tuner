import React from 'react';
import { Shield, Radio, VolumeX, Wind } from 'lucide-react';
import { CabinNoise } from '../types';

interface CabinNoiseSimulatorProps {
  selectedId: CabinNoise['id'];
  onChange: (id: CabinNoise['id']) => void;
}

export const CABIN_MODES: CabinNoise[] = [
  {
    id: 'silent',
    name: 'Silent Lab / 静音实验室',
    engineHum: 0,
    windNoise: 0,
    description: '完全无外界背景噪音，适合进行精密音频谐振测试与完美波形分析。',
  },
  {
    id: 'ev',
    name: 'Electric Vehicle / 纯电座舱',
    engineHum: 0.05,
    windNoise: 0.08,
    description: '低速30km/h纯电车座舱，极其安静。可用于校验低噪声工况下嘀嗒声是否刺耳。',
  },
  {
    id: 'ice_city',
    name: 'ICE Urban / 燃油车城市巡航',
    engineHum: 0.25,
    windNoise: 0.12,
    description: '中速50km/h燃油车车内噪音，底噪包括轻微发动机低频振鸣及市区环境。',
  },
  {
    id: 'ice_highway',
    name: 'ICE Highway / 高速巡航 (120km/h)',
    engineHum: 0.45,
    windNoise: 0.38,
    description: '高速120km/h高速公路状态，强烈的风噪、路噪和高转速发动机振鸣。用于检验提示音能否成功穿透噪音背景被驾驶员捕获。',
  },
];

export const CabinNoiseSimulator: React.FC<CabinNoiseSimulatorProps> = ({
  selectedId,
  onChange,
}) => {
  return (
    <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase font-mono">
            NVH SOUND DECK / 智能座舱声学遮蔽测试 (NVH)
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">测试提示音在不同行车背景噪音中的可辨识度</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CABIN_MODES.map((mode) => {
          const isActive = selectedId === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => onChange(mode.id)}
              className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between min-h-[95px] outline-none cursor-pointer ${
                isActive
                  ? 'bg-zinc-950 border-indigo-500/85 text-indigo-400 shadow-[0_4px_12px_rgba(99,102,241,0.08)]'
                  : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-950/70'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className={`text-2xs font-bold font-mono ${isActive ? 'text-indigo-400' : 'text-zinc-300'}`}>
                  {mode.name}
                </span>
                <span className={isActive ? 'text-indigo-400 font-bold' : 'text-zinc-650-not-real text-zinc-500'}>
                  {mode.id === 'silent' && <VolumeX size={14} />}
                  {mode.id === 'ev' && <Shield size={14} />}
                  {mode.id === 'ice_city' && <Radio size={14} />}
                  {mode.id === 'ice_highway' && <Wind size={14} />}
                </span>
              </div>
              <p className="text-4xs text-zinc-500 leading-relaxed font-mono">
                {mode.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-zinc-950/45 border border-zinc-850/60 rounded-xl leading-relaxed font-mono text-3xs text-zinc-400">
        <span className="font-bold text-zinc-300 uppercase block mb-0.5">声学掩蔽学理解:</span>
        汽车工程师在设计转向灯时，必须使用声源掩蔽公式保障车辆安全性。如果声音太小无法在高速公路（120km/h大风噪）下被辨识，极容易引发驾驶员遗忘关闭转向灯。在这里，您可以切换不同场景并点击
        <strong> <code>[ 开启转向灯 ]</code> </strong>，感受音色在噪声中是否达到完美的穿透性与豪华均衡。
      </div>
    </div>
  );
};
