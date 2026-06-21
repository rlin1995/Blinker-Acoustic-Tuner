import React, { useState } from 'react';
import { 
  Sliders, 
  Volume2, 
  Download, 
  Info, 
  Sparkles, 
  FileAudio,
  Check, 
  ArrowRight, 
  BookOpen, 
  HelpCircle,
  TrendingUp,
  Settings2,
  Minimize2,
  Share2
} from 'lucide-react';
import { SoundParams, ClickParams, CabinNoise, WaveType } from './types';
import { DEFAULT_SOUND_PARAMS, PRESETS } from './presets';
import { useAudioEngine } from './useAudioEngine';
import { renderExportWav } from './utils/audioSynthesizer';
import { DashboardPreview } from './components/DashboardPreview';
import { WaveformViewer } from './components/WaveformViewer';
import { ParameterSlider } from './components/ParameterSlider';
import { CabinNoiseSimulator } from './components/CabinNoiseSimulator';

export default function App() {
  // State for all parameters
  const [params, setParams] = useState<SoundParams>(DEFAULT_SOUND_PARAMS);
  const [selectedCabinId, setSelectedCabinId] = useState<CabinNoise['id']>('silent');
  const [activeSettingsTab, setActiveSettingsTab] = useState<'global' | 'tick' | 'tock'>('global');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('default');
  const [isExporting, setIsExporting] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);

  // Audio Engine custom hook hook
  const {
    isPlaying,
    isLightActive,
    activeSide,
    setActiveSide,
    togglePlay,
    manualClickPlay,
  } = useAudioEngine(params, selectedCabinId);

  // Preset Appliers
  const handleSelectPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    if (presetId === 'default') {
      setParams(DEFAULT_SOUND_PARAMS);
    } else {
      const preset = PRESETS.find(p => p.id === presetId);
      if (preset) {
        setParams(preset.params);
      }
    }
  };

  // State Updaters
  const updateGlobalParam = (key: keyof Omit<SoundParams, 'tick' | 'tock'>, value: number) => {
    setParams(prev => ({
      ...prev,
      [key]: value
    }));
    setSelectedPresetId('custom');
  };

  const updateClickParam = (type: 'tick' | 'tock', key: keyof ClickParams, value: any) => {
    setParams(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [key]: value
      }
    }));
    setSelectedPresetId('custom');
  };

  // WAV Generator
  const handleExportAudio = async (format: 'single' | 'loop') => {
    try {
      setIsExporting(true);
      const audioBlob = await renderExportWav(params, format);
      
      // Create download anchor link
      const url = URL.createObjectURL(audioBlob);
      const link = document.createElement('a');
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const prefix = format === 'single' ? 'single_click' : '8_cycle_loop';
      link.download = `blinker_sound_${prefix}_${params.tempo}bpm_${timestamp}.wav`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Exporting WAV failed:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col font-sans">
      
      {/* Header Bar */}
      <header className="border-b border-zinc-800 bg-[#09090B]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/15">
              <Sliders className="text-white" size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-zinc-100 tracking-tight font-mono">
                  Blinker Acoustic Tuner
                </h1>
                <span className="text-5xs bg-indigo-500/15 text-indigo-400 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                  v1.2 Live
                </span>
              </div>
              <p className="text-5xs sm:text-4xs text-zinc-500">汽车转向灯提示音物理声学可视化调谐台</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDocModal(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:border-zinc-700 text-2xs font-semibold flex items-center gap-1.5 transition-all outline-none cursor-pointer"
            >
              <BookOpen size={13} />
              <span className="hidden sm:inline">技术要求及设计规范</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Pane */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Interactive Previews, Waves and NVH Cabin (Span 7) */}
        <section className="lg:col-span-7 flex flex-col gap-6" id="audition-preview-section">
          
          {/* Key Design Criteria Checklist: Interactive Confirmation with User */}
          <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl p-5 hover:border-zinc-700/80 transition-all shadow-md relative overflow-hidden">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 mt-0.5">
                <Sparkles size={16} />
              </div>
              <div>
                <h2 className="text-xs font-bold text-zinc-200 uppercase font-mono tracking-wider">
                  转向灯提示音核心设计参数项确认
                </h2>
                <p className="text-3xs text-zinc-400 mt-0.5 leading-relaxed">
                  在进行深度调音前，本系统已对以下 4 项汽车行业关键声学指标进行全面建模。您可以直接微调以下滑块进行实时听觉验证。
                </p>
                
                {/* 4 Core Pillars Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4">
                  <div className="p-2.5 bg-zinc-950/40 rounded-xl border border-zinc-850/60 hover:bg-zinc-950/80 hover:border-zinc-800 transition-all">
                    <span className="text-4xs font-bold text-zinc-300 block font-mono">1. 双音发声频率</span>
                    <span className="text-5xs text-zinc-500 mt-1 block leading-normal">
                      由 <strong>嘀 (Tick)</strong> 起始音与 <strong>哒 (Tock)</strong> 复位音组成独立基频，模拟双片电磁力回弹。
                    </span>
                  </div>
                  <div className="p-2.5 bg-zinc-950/40 rounded-xl border border-zinc-850/60 hover:bg-zinc-950/80 hover:border-zinc-800 transition-all">
                    <span className="text-4xs font-bold text-zinc-300 block font-mono">2. 时间宽度 (Length)</span>
                    <span className="text-5xs text-zinc-500 mt-1 block leading-normal">
                      音素时长在 30~80ms，控制嘀声瞬态，避免刺耳或浑浊拖尾。
                    </span>
                  </div>
                  <div className="p-2.5 bg-zinc-950/40 rounded-xl border border-zinc-850/60 hover:bg-zinc-950/80 hover:border-zinc-800 transition-all">
                    <span className="text-4xs font-bold text-zinc-300 block font-mono">3. ADSR 震荡包络</span>
                    <span className="text-5xs text-zinc-500 mt-1 block leading-normal">
                      细分 <strong>Attack (起音)</strong>、<strong>Decay (衰减)</strong> 的过渡，塑造声音是清脆敲击还是柔和无痕感。
                    </span>
                  </div>
                  <div className="p-2.5 bg-[#121215]/40 bg-zinc-950/40 rounded-xl border border-zinc-850/60 hover:bg-zinc-950/80 hover:border-zinc-800 transition-all">
                    <span className="text-4xs font-bold text-zinc-300 block font-mono">4. 音色摩擦混合</span>
                    <span className="text-5xs text-zinc-500 mt-1 block leading-normal">
                      混入宽频高斯白噪音（Noise Mix）与不谐和泛音，逼真模拟车内仪表板阻尼与弹片摩擦。
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive BCM Dashboard panel */}
          <DashboardPreview 
            isPlaying={isPlaying}
            isLightActive={isLightActive}
            activeSide={activeSide}
            setActiveSide={setActiveSide}
            togglePlay={togglePlay}
            params={params}
          />

          {/* Dynamic oscilloscope & vector envelope graphics */}
          <WaveformViewer 
            tickParams={params.tick}
            tockParams={params.tock}
            manualClickPlay={manualClickPlay}
          />

          {/* Cabin Simulation acoustics de-masking deck */}
          <CabinNoiseSimulator 
            selectedId={selectedCabinId}
            onChange={(id) => setSelectedCabinId(id)}
          />

        </section>

        {/* Right Column: Deep Tuning Console, Presets and Export Center (Span 5) */}
        <section className="lg:col-span-12 xl:col-span-5 lg:col-start-8 lg:col-end-13 flex flex-col gap-6" id="tuning-console-section">
          
          {/* Main Controls console wrapper */}
          <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex items-center gap-2 mb-4">
                <Settings2 className="text-indigo-400" size={16} />
                <h3 className="text-xs font-semibold tracking-wide text-zinc-300 uppercase font-mono">
                  ACOUSTIC PARAMETERS / 声学调谐控制台
                </h3>
              </div>

              {/* Console Tabs */}
              <div className="flex border-b border-zinc-800 mb-5 pb-1">
                <button
                  onClick={() => setActiveSettingsTab('global')}
                  className={`flex-1 pb-2.5 text-2xs font-semibold tracking-wider uppercase font-mono transition-all border-b-2 text-center outline-none cursor-pointer ${
                    activeSettingsTab === 'global'
                      ? 'text-indigo-400 border-indigo-500 font-bold'
                      : 'text-zinc-505-not-real text-zinc-500 border-transparent hover:text-zinc-300'
                  }`}
                >
                  运行节奏及偏差
                </button>
                <button
                  onClick={() => setActiveSettingsTab('tick')}
                  className={`flex-1 pb-2.5 text-2xs font-semibold tracking-wider uppercase font-mono transition-all border-b-2 text-center outline-none cursor-pointer ${
                    activeSettingsTab === 'tick'
                      ? 'text-indigo-400 border-indigo-500 font-bold'
                      : 'text-zinc-505-not-real text-zinc-500 border-transparent hover:text-zinc-300'
                  }`}
                >
                  "嘀" (Tick ON) 设计
                </button>
                <button
                  onClick={() => setActiveSettingsTab('tock')}
                  className={`flex-1 pb-2.5 text-2xs font-semibold tracking-wider uppercase font-mono transition-all border-b-2 text-center outline-none cursor-pointer ${
                    activeSettingsTab === 'tock'
                      ? 'text-indigo-400 border-indigo-500 font-bold'
                      : 'text-zinc-505-not-real text-zinc-500 border-transparent hover:text-zinc-300'
                  }`}
                >
                  "哒" (Tock OFF) 设计
                </button>
              </div>

              {/* Tab Outputs */}
              <div className="space-y-4 min-h-[380px]">
                {activeSettingsTab === 'global' && (
                  <>
                    <ParameterSlider 
                      label="Blinking Tempo"
                      chineseLabel="闪烁工作频率"
                      value={params.tempo}
                      min={60}
                      max={200}
                      step={1}
                      unit="BPM"
                      description="法规规定：GB / ECE / FMVSS 正常范围 60 - 120 回/分钟（即 1 - 2Hz）。发生故障时闪频成倍增加。"
                      standardRangeText="正常 typical 90 BPM，双倍异常保护典型值 180 BPM"
                      onChange={(v) => updateGlobalParam('tempo', v)}
                    />
                    <ParameterSlider 
                      label="Duty Cycle"
                      chineseLabel="亮灭时间占空比"
                      value={params.dutyCycle}
                      min={35}
                      max={65}
                      step={1}
                      unit="%"
                      description="亮起耗时占总周期的百分比。调节以改变每次亮灯与暗灯的比例，影响车道交互的亮暗辨识距离。"
                      standardRangeText="法规标准 35% - 65% (典型推荐 50%)"
                      onChange={(v) => updateGlobalParam('dutyCycle', v)}
                    />
                    <ParameterSlider 
                      label="AV Sync Bias"
                      chineseLabel="声光非同步偏置"
                      value={params.syncDelay}
                      min={-100}
                      max={100}
                      step={5}
                      unit="ms"
                      description="调节声音相对于绿灯亮起发生的偏差时间。负代表声音提前，正代表声音滞后。极度检验驾驶员对错觉延迟的反馈。"
                      standardRangeText="业界苛刻阈值精度要求在 ±50ms 以内"
                      onChange={(v) => updateGlobalParam('syncDelay', v)}
                    />
                  </>
                )}

                {activeSettingsTab === 'tick' && (
                  <ClickControls 
                    params={params.tick}
                    updateParam={(k, v) => updateClickParam('tick', k, v)}
                  />
                )}

                {activeSettingsTab === 'tock' && (
                  <ClickControls 
                    params={params.tock}
                    updateParam={(k, v) => updateClickParam('tock', k, v)}
                  />
                )}
              </div>
            </div>
            
            {/* Listening Tip */}
            <div className="mt-5 p-3 sm:p-3.5 bg-zinc-950/80 rounded-xl border border-zinc-850/80 flex items-center gap-3">
              <Info className="text-indigo-400 shrink-0" size={14} />
              <p className="text-5xs sm:text-4xs text-zinc-400 leading-normal font-mono">
                <strong>实时生效:</strong> 调节上方参数时，如果下方转向灯处于
                <strong className="text-indigo-400"> <code>[ 运行中 ]</code> </strong>，参数改变将在下个闪烁周期实时渲染听到。
              </p>
            </div>
          </div>

          {/* Quick OEM Brand Presets selection block */}
          <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="text-indigo-400 animate-pulse" size={15} />
              <h3 className="text-xs font-semibold tracking-wide text-zinc-300 uppercase font-mono">
                OEM SOUND PRESETS / 名车声学遗产库 (一键预设)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Default factory setting */}
              <button
                onClick={() => handleSelectPreset('default')}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedPresetId === 'default'
                    ? 'bg-zinc-950 border-indigo-500/85 text-indigo-400 shadow-[0_4px_12px_rgba(99,102,241,0.08)]'
                    : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-950/80 text-zinc-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-bold font-mono">Factory Standard</span>
                  {selectedPresetId === 'default' && <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />}
                </div>
                <p className="text-4xs text-zinc-500 mt-1 leading-normal font-mono">出厂通用标准。融合温润声响与轻微电磁摩擦，各频阶指标和谐对等。</p>
              </button>

              {PRESETS.map((p) => {
                const isSelected = selectedPresetId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPreset(p.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-zinc-950 border-indigo-500/85 text-indigo-400 shadow-[0_4px_12px_rgba(99,102,241,0.08)]'
                        : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-950/80 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xs font-bold font-mono">{p.name}</span>
                      {isSelected && <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />}
                    </div>
                    <p className="text-4xs text-zinc-500 mt-1 leading-normal font-mono">{p.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Export and Audio generation download panel */}
          <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full -mr-10 -mt-10" />
            
            <div className="flex items-center gap-2 mb-4">
              <FileAudio className="text-indigo-400" size={15} />
              <h3 className="text-xs font-semibold tracking-wide text-zinc-300 uppercase font-mono">
                AUDIO RENDERING & EXPORT / 高级音频文件导出 (WAV)
              </h3>
            </div>
            <p className="text-3xs text-zinc-400 leading-normal font-mono mb-4">
              将您精心调谐、通过安全测试的提示音（含有 “嘀-哒” 声音）输出为无损 PCM 16-bit WAV (44.1kHz STEREO)。该高精密规格可直接导入主流音频、车载中间件、游戏引擎或者手机通知铃声中！
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => handleExportAudio('single')}
                disabled={isExporting}
                className="py-3 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 font-semibold text-2xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-zinc-200 cursor-pointer"
              >
                <Download size={13} /> Export Single Cycle / 导出单周期 (一嘀一哒)
              </button>
              <button
                onClick={() => handleExportAudio('loop')}
                disabled={isExporting}
                className="py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-2xs flex items-center justify-center gap-2 transition-all text-white disabled:opacity-50 shadow-lg shadow-indigo-500/20 cursor-pointer"
              >
                <Download size={13} /> Export Blinking Loop / 导出标准循环 (8次循环)
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer copyright */}
      <footer className="mt-12 py-6 border-t border-zinc-900 bg-zinc-950 flex flex-col sm:flex-row items-center justify-between px-8 text-4xs font-mono text-zinc-600">
        <div>
          <span>依据中华人民共和国安全强制性标称 <strong>GB 4785-2019</strong> 及欧洲 <strong>UNECE R48</strong> 汽车照明标准设计开发。</span>
        </div>
        <div className="flex gap-4 mt-2 sm:mt-0 text-zinc-500">
          <span>INSTRUMENT LABORATORY / 声学实验室</span>
          <span>© 2026</span>
        </div>
      </footer>

      {/* Technical documentation Modal */}
      {showDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-sm transition-all animate-fade-in">
          <div className="bg-[#121215] border-2 border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl relative animate-scale-up">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-850/80 flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-400">
                <BookOpen size={18} />
                <h4 className="text-xs sm:text-sm font-bold font-mono uppercase tracking-wide">
                  汽车转向提示音：声学法规与设计规范
                </h4>
              </div>
              <button 
                onClick={() => setShowDocModal(false)}
                className="p-1 text-zinc-500 hover:text-zinc-300 rounded hover:bg-zinc-800 cursor-pointer"
              >
                <Minimize2 size={16} />
              </button>
            </div>

            {/* Scrollable Modal Content */}
            <div className="p-6 overflow-y-auto leading-relaxed text-3xs text-zinc-300 font-mono space-y-4">
              <div>
                <h5 className="text-2xs font-bold text-zinc-200 border-l-2 border-indigo-500 pl-2 mb-2 uppercase">1. 全球照明与声光法规 (Lighting Protocols)</h5>
                <p className="mb-2">
                  在汽车设计中，转向灯是最关键的主动安全信息装置：
                </p>
                <ul className="list-disc pl-5 space-y-1 text-zinc-400">
                  <li><strong>中国 GB 4785-2019:</strong> 国内最严灯光大纲，近年全面对接 ECE 体系。闪烁频率范围规定为 60 至 120 回/分钟（典型值为 1.5Hz 即 90BPM ）。</li>
                  <li><strong>欧洲 UNECE R48:</strong> 明确要求配备<strong>听音 tell-tale 信号源</strong>。当转向灯接通，驾驶员必须能看到或听到动作回音。</li>
                  <li><strong>美国 FMVSS 108:</strong> 与欧洲并称全球两大主流认证。虽然音频指示不是其最高法规强制，但在行业工程实践中，车内“嘀嗒”已经是核心人机安全底线。</li>
                </ul>
              </div>

              <div>
                <h5 className="text-2xs font-bold text-zinc-200 border-l-2 border-indigo-500 pl-2 mb-2 uppercase">2. 真实物理与仿机械声学 (Physical Mimicry)</h5>
                <p className="mb-2">
                  老式汽车的“嘀嗒”声来自<strong>双金属发热片闪光器</strong>或<strong>电磁线圈继电器</strong>。每次通断电，磁片强力吸合与弹射，产生清脆短促机械摩擦碰撞。
                </p>
                <p className="mb-2 text-zinc-400">
                  现代汽车全面转为 BCM (车身控制网络) 的固态半导体(MOSFET)控制灯泡点亮，线路中不含任何触点继电器（完全静音）。为了让人类维持习惯的听觉安全关联，BCM 会将人工波形渲染为 “嘀嗒” 虚拟声发射到仪表盘扬声器。
                </p>
              </div>

              <div>
                <h5 className="text-2xs font-bold text-zinc-200 border-l-2 border-indigo-500 pl-2 mb-2 uppercase">3. 精细化声效调谐参数 (Acoustic Matrix)</h5>
                <p className="mb-2">
                  合格的车载提示音需经过数轮声腔、阻尼过滤与噪声对消调谐测试：
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
                  <li><strong>双 pitch 复律 (Double Pitch):</strong> “嘀” 与 “哒” 不是等频率的两个音，通常 ON 开弹片（嘀）硬度大，具有 1000Hz~1500Hz 尖锐频率；OFF 关弹片（哒）具有 600Hz~900Hz 低厚共鸣，二者交响使得方向指示具有节奏行进感。</li>
                  <li><strong>高阻尼衰减 (Dampening):</strong> 弹片碰撞过程在一瞬间（30~80ms）结束。如果 ADSR 中衰减期（Decay）或释音期（Release）太长，车内会产生浑浊的电流声感觉；如果太短，又偏于刺耳突兀。</li>
                  <li><strong>穿透性与遮蔽 (Auditory Masking):</strong> EV 新新能源车内部比传统发动机汽车安静 20dB。所以在新能源车中，提示音响度与基频应柔和沉稳，而在高速公路风噪 100dB 大背景下，频率应当包含 3000Hz 上位高频，确保听感完美。</li>
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-850/80 flex justify-end">
              <button 
                onClick={() => setShowDocModal(false)}
                className="py-1.5 px-4 rounded bg-indigo-600 hover:bg-indigo-500 text-2xs font-bold text-white transition-all shadow-lg shadow-indigo-500/20 cursor-pointer"
              >
                我已阅读设计白皮书
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

/**
 * Click Controls Component for rendering Tick and Tock details.
 */
interface ClickControlsProps {
  params: ClickParams;
  updateParam: (key: keyof ClickParams, value: any) => void;
}

const ClickControls: React.FC<ClickControlsProps> = ({ params, updateParam }) => {
  return (
    <div className="space-y-4">
      {/* Wave Select */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-900/35">
        <div className="flex flex-col">
          <span className="text-2xs font-bold text-slate-300 font-mono tracking-wide">
            Waveform Model <span className="text-slate-400 font-normal">/ 音色振荡波形</span>
          </span>
          <span className="text-4xs text-slate-500 mt-0.5">选择基振源以改变初始金属软硬听感。</span>
        </div>
        
        <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-850">
          {(['sine', 'triangle', 'square', 'sawtooth'] as WaveType[]).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => updateParam('waveType', w)}
              className={`px-2 py-1 rounded text-4xs font-mono font-bold uppercase transition-all ${
                params.waveType === w
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'text-slate-600 hover:text-slate-300'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* Base Pitch */}
      <ParameterSlider 
        label="Base Pitch Frequency"
        chineseLabel="发声基音频率"
        value={params.baseFrequency}
        min={400}
        max={2500}
        step={10}
        unit="Hz"
        description="决定嘀音或哒音的最中心音高基调。"
        standardRangeText="推荐范围：500Hz - 2000Hz (嘀声典型 1100Hz，哒声典型 750Hz)"
        onChange={(v) => updateParam('baseFrequency', v)}
      />

      {/* Sound Duration */}
      <ParameterSlider 
        label="Click Duration"
        chineseLabel="指示音发声长度"
        value={params.duration}
        min={15}
        max={150}
        step={1}
        unit="ms"
        description="控制单次物理接触反弹震荡产生的波长时长上限。"
        standardRangeText="法规人因标准：通常硬壳撞击限制在 30ms - 80ms 间"
        onChange={(v) => updateParam('duration', v)}
      />

      {/* ADSR Attack */}
      <ParameterSlider 
        label="Envelope Attack Time"
        chineseLabel="ADSR - 强迫起音"
        value={params.attack}
        min={0.001}
        max={0.03}
        step={0.001}
        unit="s"
        description="接触物理碰撞达到高压最强振幅的爬升时长。起步越快则打击感越高，越慢音质越平和。"
        standardRangeText="机械典型 2ms (极尖锐)，柔和奔驰典型 8ms"
        onChange={(v) => updateParam('attack', v)}
      />

      {/* ADSR Decay */}
      <ParameterSlider 
        label="Envelope Decay Time"
        chineseLabel="ADSR - 衰变落差"
        value={params.decay}
        min={0.005}
        max={0.08}
        step={0.001}
        unit="s"
        description="在最高强音碰击声波消褪到维持阶级（Sustain）的中期落差。主要调节短缩清脆性。"
        standardRangeText="典型值介于 10ms - 30ms"
        onChange={(v) => updateParam('decay', v)}
      />

      {/* ADSR Sustain */}
      <ParameterSlider 
        label="Envelope Sustain Level"
        chineseLabel="ADSR - 触后延音度"
        value={params.sustain}
        min={0}
        max={0.4}
        step={0.01}
        unit="ratio"
        description="回声释放前声音维持的强度大小。越小越符合固体碰撞，越大则有电音蜂鸣声。"
        standardRangeText="固体接触物推荐低于 0.15"
        onChange={(v) => updateParam('sustain', v)}
      />

      {/* Acoustic damping noise mixing */}
      <ParameterSlider 
        label="Contact Friction Noise"
        chineseLabel="触点摩擦物理杂音 (灰噪音)"
        value={params.noiseMix}
        min={0}
        max={1.0}
        step={0.05}
        unit="mix"
        description="在起始打击时混入随机无源白噪，模拟真正电工继电器表面合金触片的摩擦与细碎机械粘连。"
        standardRangeText="数码 Tesla 为 0.02，经典机械 Toyota 高达 0.55"
        onChange={(v) => updateParam('noiseMix', v)}
      />

      {/* Harmonic overlays */}
      <ParameterSlider 
        label="Metallic Harms Resonance"
        chineseLabel="机壳金属簧片共振泛音"
        value={params.metallicMix}
        min={0}
        max={1.0}
        step={0.05}
        unit="mix"
        description="混入非纯频不谐泛音组合，模拟仪表盘壳体和塑料遮光版内部弹性金属波片的驻波谐振。"
        standardRangeText="运动 BMW 往往推荐增加壳体金属簧片偏好"
        onChange={(v) => updateParam('metallicMix', v)}
      />

      {/* Filter low-pass */}
      <ParameterSlider 
        label="Low-pass Cutoff Filter"
        chineseLabel="高通阻尼切频滤波器"
        value={params.cutoffFreq}
        min={1500}
        max={10000}
        step={100}
        unit="Hz"
        description="削弱多少高频。高截止代表高强清脆冰冷，低截止则声音蒙在厚阻尼海绵板内，展现温和低调色彩。"
        standardRangeText="推荐范围：3000Hz - 8000Hz"
        onChange={(v) => updateParam('cutoffFreq', v)}
      />

      {/* Gain volume */}
      <ParameterSlider 
        label="Individual Sound Gain"
        chineseLabel="独立发声分路音量"
        value={params.volume}
        min={0}
        max={1.0}
        step={0.05}
        unit="gain"
        description="调节本端分音频输出比例。主要用来让嘀和哒两种频调在立体声场建立舒适主次平衡。"
        standardRangeText="推荐主频 Tick 高于从频 Tock (典型比例 1.3:1)"
        onChange={(v) => updateParam('volume', v)}
      />
    </div>
  );
};
