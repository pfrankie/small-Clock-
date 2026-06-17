import { useState } from 'react';
import { ClockSettings, StopwatchState, TimerState, ThemeColor } from './types';
import ClockCanvas from './components/ClockCanvas';
import ClockControls from './components/ClockControls';
import ExtraTools from './components/ExtraTools';
import HelpManual from './components/HelpManual';
import { motion } from 'motion/react';
import { Clock, Info, ShieldCheck, Heart, Sparkles, Monitor } from 'lucide-react';

export default function App() {
  // Initialize clock settings with gorgeous default Sleek Theme (Cyan default)
  const [settings, setSettings] = useState<ClockSettings>({
    style: 'cyberpunk',
    color: 'cyan',
    showMilliseconds: true,
    use24Hour: true,
    sizeMode: 'pip-compact',
    customWidth: 400,
    customHeight: 120,
    watermarkText: '',
    showDate: true,
    showDayOfWeek: true,
    showLunar: false,
    timeZone: 'local',
    glowEffect: true,
  });

  // Mode state for the unified app ticker (Clock, Stopwatch, or Countdown timer)
  const [mode, setMode] = useState<'clock' | 'stopwatch' | 'timer'>('clock');

  // Unified high precision Stopwatch state
  const [stopwatch, setStopwatch] = useState<StopwatchState>({
    isRunning: false,
    startTime: 0,
    elapsedTime: 0,
    laps: [],
  });

  // Unified high precision Countdown Timer state
  const [timer, setTimer] = useState<TimerState>({
    isRunning: false,
    duration: 300000, // 5 min default
    remainingTime: 300000,
    initialDuration: 300000,
  });

  // Quick theme lookup lists for App levels
  const textAccent: Record<ThemeColor, string> = {
    cyan: 'text-cyan-400',
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    amber: 'text-amber-400',
    red: 'text-red-400',
    purple: 'text-purple-400',
    white: 'text-zinc-100',
  };

  const borderAccent: Record<ThemeColor, string> = {
    cyan: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-400',
    emerald: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
    blue: 'border-blue-500/20 bg-blue-500/10 text-blue-400',
    amber: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
    red: 'border-red-500/20 bg-red-500/10 text-red-400',
    purple: 'border-purple-500/20 bg-purple-500/10 text-purple-400',
    white: 'border-white/10 bg-white/5 text-zinc-200',
  };

  const bgGradientAccent: Record<ThemeColor, string> = {
    cyan: 'from-cyan-500 to-cyan-600 shadow-cyan-500/20',
    emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-500/20',
    blue: 'from-blue-500 to-blue-600 shadow-blue-500/20',
    amber: 'from-amber-500 to-amber-600 shadow-amber-500/20',
    red: 'from-red-500 to-red-600 shadow-red-500/20',
    purple: 'from-purple-500 to-purple-600 shadow-purple-500/20',
    white: 'from-zinc-100 to-zinc-300 shadow-zinc-350/20',
  };

  const ambientGlowClass: Record<ThemeColor, string> = {
    cyan: 'bg-cyan-500/[0.08]',
    emerald: 'bg-emerald-500/[0.08]',
    blue: 'bg-blue-500/[0.08]',
    amber: 'bg-amber-500/[0.08]',
    red: 'bg-red-500/[0.08]',
    purple: 'bg-purple-500/[0.08]',
    white: 'bg-white/[0.05]',
  };

  const activeColor = settings.color;

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-zinc-100 font-sans leading-relaxed selection:bg-cyan-500/30 selection:text-cyan-300 pb-16 relative overflow-hidden" id="app-root-frame">
      
      {/* Decorative premium Sleek ambient glow backgrounds (follows active theme color!) */}
      <div className={`absolute top-0 left-1/3 w-[550px] h-[550px] ${ambientGlowClass[activeColor]} rounded-full blur-[145px] pointer-events-none -z-10 transition-all duration-700`} />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-zinc-800/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      
      {/* Container sizing */}
      <div className="max-w-6xl mx-auto px-4 pt-8 md:pt-12 space-y-8" id="app-inner-container">
        
        {/* Header Branding Panel (using motion) */}
        <motion.header 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-white/5 pb-6 gap-4"
          id="app-branding-header"
        >
          <div className="flex items-center gap-4.5" id="brand-logo-title">
            <div className={`relative p-3 rounded-2xl bg-gradient-to-br ${bgGradientAccent[activeColor]} shadow-lg transition-all duration-700`} id="brand-avatar">
              <Clock size={28} className="text-zinc-950" />
              <div className="absolute inset-0 rounded-2xl border border-white/20 animate-ping opacity-25" />
            </div>
            <div className="select-none">
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                <span>極光毫秒桌面時鐘</span>
                <span className={`text-[10px] uppercase tracking-wide font-extrabold px-2.5 py-0.5 rounded-full border transition-all duration-700 ${borderAccent[activeColor]}`}>
                  v2.0 精密置頂型
                </span>
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                專為 Windows 使用者設計的高精確度毫秒時鐘 • 支援<strong>最上層浮動子母畫面 (Picture-in-picture) 懸浮視窗</strong>與邊框調整功能
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 self-start md:self-auto" id="brand-extra-indicators">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 border border-white/5 text-zinc-300">
              <Monitor size={14} className={textAccent[activeColor]} />
              <span>Windows Natively Desktop Ready</span>
            </span>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all duration-700 border ${borderAccent[activeColor]}`}>
              <ShieldCheck size={14} />
              <span>硬體同步 RTC 精度</span>
            </span>
          </div>
        </motion.header>

        {/* Bento Grid Layout Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="bento-split-grids">
          
          {/* LEFT AREA: Canvas Realtime Viewport & Extra tools (Stopwatch/Timer) */}
          <div className="lg:col-span-7 space-y-6 flex flex-col" id="left-layout-wrapper">
            
            {/* Clock Canvas Main Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-zinc-900/80 border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center min-h-[300px] backdrop-blur-xl relative overflow-hidden"
              id="main-stage-card"
            >
              {/* Window simulation control handles to give Windows Desktop app vibe */}
              <div className="w-full flex items-center justify-between border-b border-white/5 pb-3 select-none mb-4" id="window-title-decor">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full block animate-pulse bg-current ${textAccent[activeColor]}`}></span>
                  <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-extrabold">
                    ULTRA_CLOCK // PRECISION_WIDGET
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {/* Pin badge Always on Top styling */}
                  <div className={`flex items-center gap-1 px-2 py-0.5 border rounded text-[9px] font-extrabold uppercase transition-all duration-700 ${borderAccent[activeColor]}`}>
                    <div className="w-1 h-1 bg-current rounded-full animate-bounce"></div>
                    <span>Always on Top Enabled</span>
                  </div>
                  <div className="flex gap-1 pl-2">
                    <span className="w-2 h-2 rounded-full bg-zinc-800"></span>
                    <span className="w-2 h-2 rounded-full bg-zinc-800"></span>
                    <span className="w-2 h-2 rounded-full bg-zinc-800"></span>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-1 select-none pb-4" id="stage-banner">
                <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500 block">
                  NOW PREVIEWING
                </span>
                <h2 className="text-sm font-bold text-zinc-350">
                  {mode === 'clock' && '高精準實時鐘'}
                  {mode === 'stopwatch' && '跑秒紀錄碼錶'}
                  {mode === 'timer' && '高精準倒數計時器'}
                </h2>
              </div>

              {/* Canvas element housing stream */}
              <ClockCanvas
                settings={settings}
                mode={mode}
                stopwatch={stopwatch}
                timer={timer}
              />
            </motion.div>

            {/* stopwatch/timer widgets */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              id="extra-tools-animation-wrapper"
              className="flex-1"
            >
              <ExtraTools
                settings={settings}
                mode={mode}
                setMode={setMode}
                stopwatch={stopwatch}
                setStopwatch={setStopwatch}
                timer={timer}
                setTimer={setTimer}
              />
            </motion.div>

          </div>

          {/* RIGHT AREA: Custom styles and color configuration options */}
          <motion.div 
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-5"
            id="right-layout-wrapper"
          >
            <ClockControls
              settings={settings}
              setSettings={setSettings}
            />
          </motion.div>

        </div>

        {/* Bottom manual assistance instructions */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          id="help-manual-animation-wrapper"
        >
          <HelpManual />
        </motion.div>

      </div>

      {/* Mini clean footer */}
      <footer className="mt-16 border-t border-white/5 pt-8 text-center text-zinc-500 text-xs select-none space-y-2 flex flex-col items-center" id="app-footer">
        <div className="flex items-center gap-1.5 font-medium text-zinc-400">
          <Sparkles size={11} className={`animate-pulse ${textAccent[activeColor]}`} />
          <span>精準桌面毫秒時鐘 • Frankie Custom Project</span>
        </div>
        <p className="flex items-center justify-center gap-1 text-[10px] text-zinc-500/80">
          <span>用愛與科技打造</span>
          <Heart size={9} className="text-red-500 fill-red-500 shrink-0" />
          <span>專屬 Windows 置頂毫秒體驗</span>
        </p>
      </footer>

    </div>
  );
}
