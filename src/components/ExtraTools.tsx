import { useState, useEffect, useRef } from 'react';
import { StopwatchState, TimerState, ClockSettings, ThemeColor } from '../types';
import { Play, Pause, RotateCcw, Flag, Clock, Hourglass, Bell, BellOff, Volume2 } from 'lucide-react';

interface ExtraToolsProps {
  settings: ClockSettings;
  mode: 'clock' | 'stopwatch' | 'timer';
  setMode: (mode: 'clock' | 'stopwatch' | 'timer') => void;
  stopwatch: StopwatchState;
  setStopwatch: (updater: StopwatchState | ((prev: StopwatchState) => StopwatchState)) => void;
  timer: TimerState;
  setTimer: (updater: TimerState | ((prev: TimerState) => TimerState)) => void;
}

export default function ExtraTools({
  settings,
  mode,
  setMode,
  stopwatch,
  setStopwatch,
  timer,
  setTimer,
}: ExtraToolsProps) {
  
  // Local state for timer configuration inputs
  const [inputMin, setInputMin] = useState<number>(5);
  const [inputSec, setInputSec] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Sound generator (cute retro synth buzzer using Web Audio API on sound trigger)
  const playAlarmSound = () => {
    if (!soundEnabled) return;
    try {
      // Lazy init AudioContext on user interaction/trigger
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Generate a sequence of three beautiful high-frequency synthetic desk-clock beeps
      const now = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now + i * 0.3); // B5 note (retro alarm tone)
        
        gain.gain.setValueAtTime(0.3, now + i * 0.3);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.3 + 0.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.3);
        osc.stop(now + i * 0.3 + 0.2);
      }
    } catch (e) {
      console.error('AudioContext sound failed:', e);
    }
  };

  // ----------------------------------------------------
  // STOPWATCH OPERATIONS
  // ----------------------------------------------------
  const toggleStopwatch = () => {
    setStopwatch(prev => {
      const now = Date.now();
      if (prev.isRunning) {
        // Pause: Record cumulative elapsed time
        return {
          ...prev,
          isRunning: false,
          elapsedTime: prev.elapsedTime + (now - prev.startTime),
          startTime: 0,
        };
      } else {
        // Start: Record starting reference
        return {
          ...prev,
          isRunning: true,
          startTime: now,
        };
      }
    });
  };

  const resetStopwatch = () => {
    setStopwatch({
      isRunning: false,
      startTime: 0,
      elapsedTime: 0,
      laps: [],
    });
  };

  const recordLap = () => {
    setStopwatch(prev => {
      const now = Date.now();
      const currentElapsed = prev.isRunning 
        ? prev.elapsedTime + (now - prev.startTime)
        : prev.elapsedTime;
      
      return {
        ...prev,
        laps: [currentElapsed, ...prev.laps].slice(0, 50), // Cap at 50 laps
      };
    });
  };

  // ----------------------------------------------------
  // TIMER OPERATIONS
  // ----------------------------------------------------
  const startTimer = () => {
    setTimer(prev => {
      // If remaining time is 0 (first start) or reset, apply input values
      let currentRemaining = prev.remainingTime;
      let initialDuration = prev.initialDuration;
      
      if (prev.remainingTime <= 0) {
        currentRemaining = (inputMin * 60 + inputSec) * 1000;
        initialDuration = currentRemaining;
      }

      if (currentRemaining <= 0) return prev; // Cannot start 0 timer

      return {
        ...prev,
        isRunning: true,
        remainingTime: currentRemaining,
        initialDuration,
        lastTickTime: Date.now(),
      } as any;
    });
  };

  const pauseTimer = () => {
    setTimer(prev => {
      if (!prev.isRunning) return prev;
      const elapsedSinceStart = Date.now() - (prev as any).lastTickTime;
      const finalRemaining = Math.max(0, prev.remainingTime - elapsedSinceStart);

      return {
        ...prev,
        isRunning: false,
        remainingTime: finalRemaining,
      };
    });
  };

  const resetTimer = () => {
    const currentRemaining = (inputMin * 60 + inputSec) * 1000;
    setTimer({
      isRunning: false,
      duration: currentRemaining,
      remainingTime: currentRemaining,
      initialDuration: currentRemaining,
    });
  };

  // Shortcut quick presets for timers
  const setTimerPreset = (minutes: number) => {
    setInputMin(minutes);
    setInputSec(0);
    const durationMs = minutes * 60 * 1000;
    setTimer({
      isRunning: false,
      duration: durationMs,
      remainingTime: durationMs,
      initialDuration: durationMs,
    });
  };

  // Timer interval updates
  useEffect(() => {
    let timerInterval: number;

    if (timer.isRunning) {
      timerInterval = window.setInterval(() => {
        setTimer(prev => {
          if (!prev.isRunning) return prev;
          const now = Date.now();
          const elapsed = now - (prev as any).lastTickTime;
          const remaining = Math.max(0, prev.remainingTime - elapsed);

          // Handle timer alarm complete
          if (remaining <= 0) {
            playAlarmSound();
            return {
              ...prev,
              isRunning: false,
              remainingTime: 0,
            };
          }

          return {
            ...prev,
            remainingTime: remaining,
            lastTickTime: now,
          } as any;
        });
      }, 30); // Frequent updates for continuous rendering
    }

    return () => clearInterval(timerInterval);
  }, [timer.isRunning]);

  // Format stopwatch/timer lap output lists
  const formatTimeInterval = (msTotal: number) => {
    const ms = Math.floor(msTotal % 1000);
    const sec = Math.floor((msTotal / 1000) % 60);
    const min = Math.floor((msTotal / (1000 * 60)) % 60);
    const hr = Math.floor(msTotal / (1000 * 60 * 60));

    const hh = String(hr).padStart(2, '0');
    const mm = String(min).padStart(2, '0');
    const ss = String(sec).padStart(2, '0');
    const msStr = String(ms).padStart(3, '0');
    return `${hh}:${mm}:${ss}.${msStr}`;
  };

  // Theme custom options mapping
  const activeColor = settings.color as ThemeColor;

  const bgAccent: Record<ThemeColor, string> = {
    cyan: 'bg-cyan-500 text-zinc-950 font-bold shadow-[0_0_12px_rgba(34,211,238,0.3)] hover:bg-cyan-400',
    emerald: 'bg-emerald-500 text-zinc-950 font-bold shadow-[0_0_12px_rgba(16,185,129,0.35)] hover:bg-emerald-400',
    blue: 'bg-blue-500 text-white font-medium shadow-[0_0_12px_rgba(59,130,246,0.35)] hover:bg-blue-400',
    amber: 'bg-amber-500 text-zinc-950 font-medium shadow-[0_0_12px_rgba(245,158,11,0.35)] hover:bg-amber-400',
    red: 'bg-red-500 text-white font-medium shadow-[0_0_12px_rgba(239,68,68,0.35)] hover:bg-red-400',
    purple: 'bg-purple-500 text-white font-medium shadow-[0_0_12px_rgba(168,85,247,0.35)] hover:bg-purple-400',
    white: 'bg-zinc-100 text-zinc-950 font-bold shadow-[0_0_12px_rgba(255,255,255,0.25)] hover:bg-white',
  };

  const textAccent: Record<ThemeColor, string> = {
    cyan: 'text-cyan-400',
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    amber: 'text-amber-400',
    red: 'text-red-400',
    purple: 'text-purple-400',
    white: 'text-zinc-100',
  };

  const focusBorderAccent: Record<ThemeColor, string> = {
    cyan: 'focus:border-cyan-500/70',
    emerald: 'focus:border-emerald-500/70',
    blue: 'focus:border-blue-500/70',
    amber: 'focus:border-amber-500/70',
    red: 'focus:border-red-500/70',
    purple: 'focus:border-purple-500/70',
    white: 'focus:border-white/70',
  };

  const barAccent: Record<ThemeColor, string> = {
    cyan: 'from-cyan-500 to-cyan-300',
    emerald: 'from-emerald-500 to-emerald-300',
    blue: 'from-blue-500 to-blue-300',
    amber: 'from-amber-500 to-amber-300',
    red: 'from-red-500 to-red-300',
    purple: 'from-purple-500 to-purple-300',
    white: 'from-white to-zinc-300',
  };

  const pillBgAccent: Record<ThemeColor, string> = {
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    red: 'bg-red-500/10 text-red-400 border-red-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    white: 'bg-white/10 text-zinc-200 border-white/20',
  };

  return (
    <div className="w-full space-y-5" id="extra-tools-panel">
      {/* Tab Navigation header */}
      <div className="bg-zinc-950/60 p-1 rounded-xl border border-white/5 grid grid-cols-3 gap-1 select-none" id="tooltabs">
        <button
          onClick={() => setMode('clock')}
          className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'clock'
              ? bgAccent[activeColor]
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
          id="btn-tab-clock"
        >
          <Clock size={14} />
          <span>小時鐘模式</span>
        </button>

        <button
          onClick={() => setMode('stopwatch')}
          className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'stopwatch'
              ? bgAccent[activeColor]
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
          id="btn-tab-stopwatch"
        >
          <Flag size={14} />
          <span>精準碼錶</span>
        </button>

        <button
          onClick={() => setMode('timer')}
          className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            mode === 'timer'
              ? bgAccent[activeColor]
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
          }`}
          id="btn-tab-timer"
        >
          <Hourglass size={14} />
          <span>倒數計時器</span>
        </button>
      </div>

      {/* Mode Panel Container */}
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl min-h-[140px]" id="tab-outlet-box">
        
        {/* MODE A: MAIN CLOCK INFO */}
        {mode === 'clock' && (
          <div className="space-y-3 animate-fade-in text-center py-2" id="clock-mode-tab-content">
            <h4 className="text-zinc-200 font-semibold text-sm">🕰️ 桌面高精準毫秒時鐘</h4>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
              此時鐘已串接您的本機硬體振盪器，支援最高達 <strong>1毫秒精度</strong> 的完美實時同步。按一下上方「啟用 Windows 最上層顯示」按鈕，即可將時鐘變成浮動卡片，浮在所有視窗最上層。
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${pillBgAccent[activeColor]}`}>
                ● 實時同步中
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-850 text-zinc-400 border border-white/5">
                60 FPS 渲染過濾
              </span>
            </div>
          </div>
        )}

        {/* MODE B: HIGH PRECISION STOPWATCH */}
        {mode === 'stopwatch' && (
          <div className="space-y-4 animate-fade-in" id="stopwatch-mode-tab-content">
            <div className="flex items-center justify-between">
              <h4 className="text-zinc-200 font-semibold text-sm">⏱️ 毫秒跑秒碼錶 (具有計圈計時)</h4>
              <button
                onClick={resetStopwatch}
                className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 font-semibold transition-colors cursor-pointer"
                id="stopwatch-reset-header"
              >
                <RotateCcw size={12} />
                <span>重設</span>
              </button>
            </div>

            {/* Core Control actions */}
            <div className="flex gap-2">
              <button
                onClick={toggleStopwatch}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-2 transition-all ${
                  stopwatch.isRunning
                    ? 'bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold'
                    : bgAccent[activeColor]
                }`}
                id="btn-stopwatch-toggle"
              >
                {stopwatch.isRunning ? <Pause size={13} /> : <Play size={13} />}
                <span>{stopwatch.isRunning ? '暫停碼錶' : '開始計時'}</span>
              </button>

              <button
                onClick={recordLap}
                disabled={!stopwatch.isRunning && stopwatch.elapsedTime === 0}
                className="px-4 py-3 bg-[#0c0c0e] hover:bg-zinc-800 border border-white/5 hover:border-white/10 disabled:opacity-30 disabled:hover:bg-[#0c0c0e] text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all shrink-0"
                id="btn-stopwatch-lap"
              >
                <Flag size={13} />
                <span>計圈 (Lap)</span>
              </button>
            </div>

            {/* Laps List */}
            {stopwatch.laps.length > 0 && (
              <div className="space-y-2 pt-1" id="stopwatch-laps-box">
                <div className="text-[11px] text-zinc-500 font-semibold px-1 flex justify-between select-none">
                  <span>計圈序號</span>
                  <span>記錄時間</span>
                </div>
                <div className="max-h-[140px] overflow-y-auto rounded-lg border border-white/5 bg-[#050507] divide-y divide-zinc-900" id="laps-list scrollbar">
                  {stopwatch.laps.map((lap, index) => (
                    <div key={index} className="p-2 text-xs flex justify-between tracking-wide font-mono text-zinc-350">
                      <span className="text-zinc-500 font-semibold">LAP #{stopwatch.laps.length - index}</span>
                      <span className={`font-bold ${textAccent[activeColor]}`}>{formatTimeInterval(lap)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE C: STOPWATCH COUNTDOWN TIMER */}
        {mode === 'timer' && (
          <div className="space-y-4 animate-fade-in" id="timer-mode-tab-content">
            <div className="flex items-center justify-between">
              <h4 className="text-zinc-200 font-semibold text-sm">⏳ 毫秒倒數定時器 (具有鬧鈴響音)</h4>
              <div className="flex items-center gap-3">
                {/* Alarm Sound switch */}
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-1 rounded hover:bg-zinc-800 transition-colors cursor-pointer flex items-center gap-1 ${soundEnabled ? textAccent[activeColor] : 'text-zinc-500'}`}
                  title={soundEnabled ? '音效已開啟' : '音效已關閉'}
                  id="timer-sound-switch"
                >
                  {soundEnabled ? <Bell size={13} /> : <BellOff size={13} />}
                  <span className="text-[10px] font-semibold">{soundEnabled ? '鈴聲啟用' : '靜音'}</span>
                </button>
                <button
                  onClick={resetTimer}
                  className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 font-semibold transition-colors cursor-pointer"
                  id="timer-reset-btn"
                >
                  <RotateCcw size={12} />
                  <span>重設</span>
                </button>
              </div>
            </div>

            {/* Config setup inputs if not running */}
            {!timer.isRunning && timer.remainingTime === timer.initialDuration && (
              <div className="space-y-3" id="timer-config-panel">
                <div className="grid grid-cols-2 gap-3" id="inputspin">
                  {/* Min setting */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-zinc-450 font-semibold block">分鐘 (Minutes)</span>
                    <input
                      type="number"
                      min="0"
                      max="180"
                      value={inputMin}
                      onChange={e => setInputMin(Math.max(0, parseInt(e.target.value) || 0))}
                      className={`w-full px-3 py-1.5 bg-[#0c0c0e] border border-white/5 rounded-lg text-sm text-zinc-100 font-mono ${focusBorderAccent[activeColor]} focus:outline-none`}
                    />
                  </div>
                  {/* Sec setting */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-zinc-450 font-semibold block">秒鐘 (Seconds)</span>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={inputSec}
                      onChange={e => setInputSec(Math.min(59, Math.max(0, parseInt(e.target.value) || 0)))}
                      className={`w-full px-3 py-1.5 bg-[#0c0c0e] border border-white/5 rounded-lg text-sm text-zinc-100 font-mono ${focusBorderAccent[activeColor]} focus:outline-none`}
                    />
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1.5" id="presetsbox">
                  {[1, 3, 5, 10, 25, 45].map(presetMin => (
                    <button
                      key={presetMin}
                      onClick={() => setTimerPreset(presetMin)}
                      className="px-2 py-1 bg-black/40 hover:bg-zinc-800 border border-white/5 rounded text-[11px] font-mono font-bold text-zinc-400 hover:text-zinc-200 cursor-pointer transition-all"
                      id={`preset-btn-${presetMin}`}
                    >
                      {presetMin}M
                    </button>
                  ))}
                  <button
                    onClick={playAlarmSound}
                    className={`ml-auto px-2 py-1 bg-black/30 border border-white/5 rounded text-[11px] ${textAccent[activeColor]} hover:text-zinc-200 flex items-center gap-1 hover:border-white/10 cursor-pointer`}
                    id="btn-sound-test"
                  >
                    <Volume2 size={11} />
                    <span>測試鈴聲</span>
                  </button>
                </div>
              </div>
            )}

            {/* Display active running countdown status */}
            {(timer.isRunning || timer.remainingTime < timer.initialDuration) && (
              <div className="p-3.5 rounded-xl bg-black/20 border border-white/5 text-center space-y-1 animate-fade-in" id="timer-active-running-status">
                <span className="text-xs text-zinc-400 font-semibold">定時剩餘比例</span>
                <div className="w-full bg-[#0c0c0e] rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`bg-gradient-to-r ${barAccent[activeColor]} h-1.5 rounded-full transition-all duration-300`} 
                    style={{ width: `${timer.initialDuration ? (timer.remainingTime / timer.initialDuration) * 100 : 0}%` }}
                  />
                </div>
                <div className="text-[10px] text-zinc-500 flex justify-between font-mono pt-1">
                  <span>0:00.000</span>
                  <span>目標: {formatTimeInterval(timer.initialDuration).substring(3, 11)}</span>
                </div>
              </div>
            )}

            {/* Play/Pause Actions */}
            <div className="flex gap-2">
              <button
                onClick={timer.isRunning ? pauseTimer : startTimer}
                disabled={!timer.isRunning && inputMin === 0 && inputSec === 0 && timer.remainingTime <= 0}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-2 transition-all ${
                  timer.isRunning
                    ? 'bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold'
                    : bgAccent[activeColor] + ' disabled:opacity-30'
                }`}
                id="btn-timer-action"
              >
                {timer.isRunning ? <Pause size={13} /> : <Play size={13} />}
                <span>{timer.isRunning ? '暫停計時器' : '開始倒數'}</span>
              </button>

              {(timer.isRunning || timer.remainingTime < timer.duration) && (
                <button
                  onClick={resetTimer}
                  className="px-4 py-3 bg-[#0c0c0e] hover:bg-zinc-800 border border-white/5 hover:border-white/10 text-zinc-300 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all shrink-0"
                  id="btn-timer-reset-inside"
                >
                  <RotateCcw size={12} />
                  <span>取消重置</span>
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
