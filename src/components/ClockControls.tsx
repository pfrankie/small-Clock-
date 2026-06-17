import { ClockSettings, ClockStyle, ThemeColor } from '../types';
import { Palette, Layout, Settings, Sparkles, Sliders, Type, Globe, Check } from 'lucide-react';

interface ClockControlsProps {
  settings: ClockSettings;
  setSettings: (updater: ClockSettings | ((prev: ClockSettings) => ClockSettings)) => void;
}

const styles: { value: ClockStyle; label: string; desc: string }[] = [
  { value: 'digital', label: '現代數位', desc: '乾淨的無襯線字體，百搭首選' },
  { value: 'cyberpunk', label: '賽博龐克', desc: '未來科技感科技霓虹與邊框飾條' },
  { value: 'analog', label: '經典指針', desc: '圓形發光錶盤與極速圓滑指針' },
  { value: 'terminal', label: '極光終端', desc: '駭客風綠色程式碼終端與輸入游標' },
  { value: 'led', label: 'LCD 矩陣', desc: '復古模擬液晶電子錶顯示樣式' },
  { value: 'elegant', label: '優雅襯線', desc: '羅馬書誌經典襯線體，沈穩內斂' },
];

const colors: { value: ThemeColor; label: string; class: string; bgClass: string }[] = [
  { value: 'cyan', label: '霓虹藍', class: 'bg-cyan-500', bgClass: 'bg-cyan-950/40 text-cyan-400' },
  { value: 'emerald', label: '極光綠', class: 'bg-emerald-500', bgClass: 'bg-emerald-950/40 text-emerald-400' },
  { value: 'blue', label: '科技藍', class: 'bg-blue-500', bgClass: 'bg-blue-950/40 text-blue-400' },
  { value: 'amber', label: '黃火藥', class: 'bg-amber-500', bgClass: 'bg-amber-950/40 text-amber-400' },
  { value: 'red', label: '脈衝紅', class: 'bg-red-500', bgClass: 'bg-red-950/40 text-red-400' },
  { value: 'purple', label: '量子紫', class: 'bg-purple-500', bgClass: 'bg-purple-950/40 text-purple-400' },
  { value: 'white', label: '冰晶白', class: 'bg-white', bgClass: 'bg-slate-800 text-white' },
];

const sizePresets: { value: ClockSettings['sizeMode']; label: string; desc: string; w: number; h: number }[] = [
  { value: 'pip-compact', label: '橫式緊湊型', desc: '400 x 120 像素 • 最推薦的桌面時鐘尺寸', w: 400, h: 120 },
  { value: 'pip-micro', label: '极簡橫幅', desc: '320 x 60 像素 • 僅顯示高精準度時分秒', w: 320, h: 60 },
  { value: 'pip-square', label: '方形小儀錶', desc: '300 x 300 像素 • 包含完整日期與指針錶盤', w: 300, h: 300 },
  { value: 'custom', label: '自訂尺寸', desc: '手動拖曳滑桿，完美貼合您的螢幕配置', w: 450, h: 150 },
];

const timezones = [
  { value: 'local', label: '系統本地時間 (Local)' },
  { value: 'UTC', label: '世界協調時間 (UTC/GMT)' },
  { value: 'Asia/Taipei', label: '台北 / 香港時間 (GMT+8)' },
  { value: 'Asia/Tokyo', label: '東京 / 首爾時間 (GMT+9)' },
  { value: 'America/New_York', label: '紐約東部時間 (GMT-4)' },
  { value: 'Europe/London', label: '倫敦標準時間 (GMT+1)' },
];

// Aesthetic helper styles for the Sleek theme
const textAccent: Record<ThemeColor, string> = {
  cyan: 'text-cyan-400',
  emerald: 'text-emerald-400',
  blue: 'text-blue-400',
  amber: 'text-amber-400',
  red: 'text-red-400',
  purple: 'text-purple-400',
  white: 'text-white',
};

const borderAccent: Record<ThemeColor, string> = {
  cyan: 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]',
  emerald: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)]',
  blue: 'border-blue-500/50 bg-blue-500/10 text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.25)]',
  amber: 'border-amber-500/50 bg-amber-500/10 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)]',
  red: 'border-red-500/50 bg-red-500/10 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.25)]',
  purple: 'border-purple-500/50 bg-purple-500/10 text-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.25)]',
  white: 'border-white/50 bg-white/10 text-white',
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

const sliderAccent: Record<ThemeColor, string> = {
  cyan: 'accent-cyan-500',
  emerald: 'accent-emerald-500',
  blue: 'accent-blue-500',
  amber: 'accent-amber-500',
  red: 'accent-red-500',
  purple: 'accent-purple-500',
  white: 'accent-slate-200',
};

const switchAccent: Record<ThemeColor, string> = {
  cyan: 'peer-checked:bg-cyan-500',
  emerald: 'peer-checked:bg-emerald-500',
  blue: 'peer-checked:bg-blue-500',
  amber: 'peer-checked:bg-amber-500',
  red: 'peer-checked:bg-red-500',
  purple: 'peer-checked:bg-purple-500',
  white: 'peer-checked:bg-zinc-200',
};

export default function ClockControls({ settings, setSettings }: ClockControlsProps) {
  
  const updateSetting = <K extends keyof ClockSettings>(key: K, value: ClockSettings[K]) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const activeColor = settings.color;

  return (
    <div className="w-full space-y-6" id="clock-controls-root">
      
      {/* 1. Style Picker */}
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl space-y-4" id="section-styles">
        <h3 className="text-zinc-100 font-semibold flex items-center gap-2 text-sm select-none">
          <Layout size={16} className={textAccent[activeColor]} />
          <span>風格樣式設定 (Clock Style)</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="stylesgrid">
          {styles.map(style => (
            <button
              key={style.value}
              onClick={() => updateSetting('style', style.value)}
              className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${
                settings.style === style.value
                  ? borderAccent[activeColor]
                  : 'border-white/5 bg-black/20 hover:border-white/15 text-zinc-300 hover:text-zinc-200'
              }`}
              id={`style-btn-${style.value}`}
            >
              <div className="font-semibold text-sm flex items-center justify-between w-full">
                <span>{style.label}</span>
                {settings.style === style.value && <Check size={14} className={textAccent[activeColor]} />}
              </div>
              <span className="text-xs text-zinc-400 line-clamp-1">{style.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Color Palette */}
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl space-y-4" id="section-colors">
        <h3 className="text-zinc-100 font-semibold flex items-center gap-2 text-sm select-none">
          <Palette size={16} className={textAccent[activeColor]} />
          <span>霓虹燈色調風格 (Theme Colors)</span>
        </h3>
        
        <div className="grid grid-cols-3 sm:grid-cols-7 gap-2" id="colorsgrid">
          {colors.map(color => (
            <button
              key={color.value}
              onClick={() => updateSetting('color', color.value)}
              className={`p-2 rounded-xl border cursor-pointer flex flex-col items-center justify-center gap-2 transition-all ${
                settings.color === color.value
                  ? 'border-white/20 bg-zinc-800 text-zinc-100'
                  : 'border-white/5 bg-black/20 hover:border-white/15 text-zinc-400 hover:text-zinc-300'
              }`}
              id={`color-btn-${color.value}`}
            >
              <div className={`w-4 h-4 rounded-full ${color.class} shadow-md ring-2 ring-zinc-950`} />
              <span className="text-[10px] font-bold tracking-tight">{color.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Window & Canvas Dimensions */}
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl space-y-4" id="section-dimensions">
        <h3 className="text-zinc-100 font-semibold flex items-center gap-2 text-sm select-none">
          <Sliders size={16} className={textAccent[activeColor]} />
          <span>時鐘視窗尺寸規格 (Presets & Sizing)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="sizingpresets-grid">
          {sizePresets.map(preset => (
            <button
              key={preset.value}
              onClick={() => {
                updateSetting('sizeMode', preset.value);
                if (preset.value !== 'custom') {
                  updateSetting('customWidth', preset.w);
                  updateSetting('customHeight', preset.h);
                }
              }}
              className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${
                settings.sizeMode === preset.value
                  ? borderAccent[activeColor]
                  : 'border-white/5 bg-black/20 hover:border-white/15 text-zinc-300'
              }`}
              id={`size-preset-btn-${preset.value}`}
            >
              <div className="font-semibold text-sm flex items-center justify-between">
                <span>{preset.label}</span>
                {settings.sizeMode === preset.value && <Check size={14} className={textAccent[activeColor]} />}
              </div>
              <span className="text-xs text-zinc-400 line-clamp-1">{preset.desc}</span>
            </button>
          ))}
        </div>

        {/* Custom size sliders if sizeMode is custom */}
        {settings.sizeMode === 'custom' && (
          <div className="p-4 rounded-xl bg-black/20 border border-white/5 space-y-4" id="custom-size-sliders">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-zinc-300">
                <span className="font-medium">視窗寬度 (Width)</span>
                <span className={`font-mono font-semibold ${textAccent[activeColor]}`}>{settings.customWidth} px</span>
              </div>
              <input
                type="range"
                min="200"
                max="800"
                step="5"
                value={settings.customWidth}
                onChange={e => updateSetting('customWidth', parseInt(e.target.value))}
                className={`w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer ${sliderAccent[activeColor]}`}
                id="range-width"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-zinc-300">
                <span className="font-medium">視窗高度 (Height)</span>
                <span className={`font-mono font-semibold ${textAccent[activeColor]}`}>{settings.customHeight} px</span>
              </div>
              <input
                type="range"
                min="50"
                max="600"
                step="5"
                value={settings.customHeight}
                onChange={e => updateSetting('customHeight', parseInt(e.target.value))}
                className={`w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer ${sliderAccent[activeColor]}`}
                id="range-height"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. Functional Toggles */}
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl space-y-4" id="section-features">
        <h3 className="text-zinc-100 font-semibold flex items-center gap-2 text-sm select-none">
          <Settings size={16} className={textAccent[activeColor]} />
          <span>細節與顯示開關 (Fine Tuning Settings)</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="featuresgrid">
          
          {/* Show Milliseconds */}
          <label className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 cursor-pointer hover:border-white/10 transition-all text-zinc-300 select-none">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">包括/顯示毫秒 (Milliseconds)</span>
              <span className="text-[11px] text-zinc-400">精準追蹤每一毫秒 (.000)</span>
            </div>
            <input
              type="checkbox"
              checked={settings.showMilliseconds}
              onChange={e => updateSetting('showMilliseconds', e.target.checked)}
              className="sr-only peer"
              id="chk-milliseconds"
            />
            <div className={`relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-zinc-500 after:border-zinc-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${switchAccent[activeColor]} peer-checked:after:bg-zinc-950`} />
          </label>

          {/* Use 24-Hour */}
          <label className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 cursor-pointer hover:border-white/10 transition-all text-zinc-300 select-none">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">24 小時制 (24H Format)</span>
              <span className="text-[11px] text-zinc-400">切換 24H 或 AM/PM 12H 制</span>
            </div>
            <input
              type="checkbox"
              checked={settings.use24Hour}
              onChange={e => updateSetting('use24Hour', e.target.checked)}
              className="sr-only peer"
              id="chk-24hour"
            />
            <div className={`relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-zinc-500 after:border-zinc-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${switchAccent[activeColor]} peer-checked:after:bg-zinc-950`} />
          </label>

          {/* Show Date */}
          <label className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 cursor-pointer hover:border-white/10 transition-all text-zinc-300 select-none">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">顯示日期印記 (Show Date)</span>
              <span className="text-[11px] text-zinc-400">加註西元年月日 (YYYY-MM-DD)</span>
            </div>
            <input
              type="checkbox"
              checked={settings.showDate}
              onChange={e => updateSetting('showDate', e.target.checked)}
              className="sr-only peer"
              id="chk-date"
            />
            <div className={`relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-zinc-500 after:border-zinc-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${switchAccent[activeColor]} peer-checked:after:bg-zinc-950`} />
          </label>

          {/* Show Day of Week */}
          <label className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 cursor-pointer hover:border-white/10 transition-all text-zinc-300 select-none">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">顯示星期標記 (Show Day)</span>
              <span className="text-[11px] text-zinc-400">顯示星期一至星期日標示</span>
            </div>
            <input
              type="checkbox"
              checked={settings.showDayOfWeek}
              onChange={e => updateSetting('showDayOfWeek', e.target.checked)}
              className="sr-only peer"
              id="chk-day"
            />
            <div className={`relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-zinc-500 after:border-zinc-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${switchAccent[activeColor]} peer-checked:after:bg-zinc-950`} />
          </label>

          {/* Glow Effect toggle */}
          <label className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5 cursor-pointer hover:border-white/10 transition-all text-zinc-300 select-none">
            <div className="flex flex-col">
              <span className="text-sm font-semibold">霓虹發光效果 (Glow Effect)</span>
              <span className="text-[11px] text-zinc-400">開啟發光霓虹，增加視覺氛圍</span>
            </div>
            <input
              type="checkbox"
              checked={settings.glowEffect}
              onChange={e => updateSetting('glowEffect', e.target.checked)}
              className="sr-only peer"
              id="chk-glow"
            />
            <div className={`relative w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-zinc-500 after:border-zinc-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${switchAccent[activeColor]} peer-checked:after:bg-zinc-950`} />
          </label>

        </div>
      </div>

      {/* 5. Timezone Selection */}
      <div className="bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-5 border border-white/10 shadow-2xl space-y-4" id="section-advanced">
        <h3 className="text-zinc-100 font-semibold flex items-center gap-2 text-sm select-none">
          <Globe size={16} className={textAccent[activeColor]} />
          <span>國際城市時區切換 (Timezones)</span>
        </h3>

        <div className="space-y-1.5" id="select-timezone-container">
          <label className="text-xs text-zinc-300 flex items-center gap-1.5 font-medium select-none" htmlFor="select-timezone">
            <Globe size={13} className="text-zinc-500" />
            <span>選擇目標城市時區</span>
          </label>
          <select
            id="select-timezone"
            value={settings.timeZone}
            onChange={e => updateSetting('timeZone', e.target.value)}
            className={`w-full px-4 py-2.5 bg-black/30 border border-white/5 ${focusBorderAccent[activeColor]} rounded-xl text-zinc-200 text-sm focus:outline-none cursor-pointer transition-colors`}
          >
            {timezones.map(tz => (
              <option key={tz.value} value={tz.value} className="bg-zinc-950 text-zinc-200">
                {tz.label}
              </option>
            ))}
          </select>
        </div>
      </div>

    </div>
  );
}
