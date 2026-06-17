import { ClockSettings, ClockStyle, ThemeColor, StopwatchState, TimerState } from '../types';

// Theme color definitions for Canvas drawings
export const canvasColors: Record<ThemeColor, { primary: string; secondary: string; glow: string; text: string; bg: string }> = {
  cyan: {
    primary: '#22d3ee', // cyan-400
    secondary: '#71717a', // zinc-400 for neat sleek status texts
    glow: 'rgba(34, 211, 238, 0.45)',
    text: '#f2fefe',
    bg: '#09090b', // zinc-950/obsidian ground
  },
  emerald: {
    primary: '#10b981', // emerald-500
    secondary: '#047857', // emerald-700
    glow: 'rgba(16, 185, 129, 0.4)',
    text: '#ecfdf5',
    bg: '#022c22', // emerald-950
  },
  blue: {
    primary: '#3b82f6', // blue-500
    secondary: '#1d4ed8', // blue-700
    glow: 'rgba(59, 130, 246, 0.4)',
    text: '#eff6ff',
    bg: '#111827', // dark slate for cleaner look
  },
  amber: {
    primary: '#f59e0b', // amber-500
    secondary: '#b45309', // amber-700
    glow: 'rgba(245, 158, 11, 0.4)',
    text: '#fffbeb',
    bg: '#180f02', // cleaner deep background
  },
  red: {
    primary: '#ef4444', // red-500
    secondary: '#b91c1c', // red-700
    glow: 'rgba(239, 68, 68, 0.4)',
    text: '#fef2f2',
    bg: '#1c0505', // cleaner deep red-black
  },
  purple: {
    primary: '#a855f7', // purple-500
    secondary: '#7e22ce', // purple-700
    glow: 'rgba(168, 85, 247, 0.4)',
    text: '#faf5ff',
    bg: '#120224', // cleaner deep purple-black
  },
  white: {
    primary: '#ffffff',
    secondary: '#9ca3af', // gray-400
    glow: 'rgba(255, 255, 255, 0.25)',
    text: '#f9fafb',
    bg: '#09090b', // gray-900 (dark for nice contrast)
  },
};

export function drawClockCanvas(
  canvas: HTMLCanvasElement,
  settings: ClockSettings,
  mode: 'clock' | 'stopwatch' | 'timer',
  stopwatch: StopwatchState,
  timer: TimerState
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  const theme = canvasColors[settings.color];

  // 1. Draw Background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);

  // Add subtle grain/background noise or tech grids for styled clocks
  if (settings.style === 'terminal' || settings.style === 'cyberpunk') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    // Draw horizontal grid lines
    for (let y = 0; y < height; y += 15) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    // Draw vertical grid lines
    for (let x = 0; x < width; x += 15) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  }

  // Draw cyber corners for Cyberpunk Style
  if (settings.style === 'cyberpunk') {
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2;
    // Top-Left corner
    ctx.beginPath();ctx.moveTo(5, 20);ctx.lineTo(5, 5);ctx.lineTo(20, 5);ctx.stroke();
    // Top-Right corner
    ctx.beginPath();ctx.moveTo(width - 5, 20);ctx.lineTo(width - 5, 5);ctx.lineTo(width - 20, 5);ctx.stroke();
    // Bottom-Left corner
    ctx.beginPath();ctx.moveTo(5, height - 20);ctx.lineTo(5, height - 5);ctx.lineTo(20, height - 5);ctx.stroke();
    // Bottom-Right corner
    ctx.beginPath();ctx.moveTo(width - 5, height - 20);ctx.lineTo(width - 5, height - 5);ctx.lineTo(width - 20, height - 5);ctx.stroke();
  }

  // 2. Fetch Clock variables
  const now = new Date();
  
  // Set up timezone override
  let targetDate = now;
  if (settings.timeZone !== 'local') {
    try {
      const tzString = now.toLocaleString('en-US', { timeZone: settings.timeZone });
      targetDate = new Date(tzString);
      // Re-apply millisecond component which is often dropped in localized convert
      const currentMs = now.getMilliseconds();
      targetDate.setMilliseconds(currentMs);
    } catch (e) {
      // fallback to local if timezone invalid
      targetDate = now;
    }
  }

  const hours = targetDate.getHours();
  const minutes = targetDate.getMinutes();
  const seconds = targetDate.getSeconds();
  const milliseconds = targetDate.getMilliseconds();

  // Create formatted text output strings
  let timeStr = '';
  let msStr = '';

  if (mode === 'clock') {
    // Determine AM/PM if 12-hour
    let displayHours = hours;
    let ampm = '';
    if (!settings.use24Hour) {
      ampm = hours >= 12 ? ' PM' : ' AM';
      displayHours = hours % 12;
      if (displayHours === 0) displayHours = 12;
    }

    const hh = String(displayHours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    timeStr = `${hh}:${mm}:${ss}${ampm}`;
    msStr = '.' + String(milliseconds).padStart(3, '0');
  } else if (mode === 'stopwatch') {
    // Current stopwatch drawing calculation
    let elapsed = stopwatch.elapsedTime;
    if (stopwatch.isRunning && stopwatch.startTime > 0) {
      elapsed += (Date.now() - stopwatch.startTime);
    }
    const msTotal = elapsed;
    const ms = Math.floor(msTotal % 1000);
    const sec = Math.floor((msTotal / 1000) % 60);
    const min = Math.floor((msTotal / (1000 * 60)) % 60);
    const hr = Math.floor(msTotal / (1000 * 60 * 60));

    const hh = String(hr).padStart(2, '0');
    const mm = String(min).padStart(2, '0');
    const ss = String(sec).padStart(2, '0');
    timeStr = `${hh}:${mm}:${ss}`;
    msStr = '.' + String(ms).padStart(3, '0');
  } else if (mode === 'timer') {
    // Current timer calculation
    let remaining = timer.remainingTime;
    if (timer.isRunning) {
      const elapsedSinceStart = Date.now() - (timer as any).lastTickTime;
      remaining = Math.max(0, timer.remainingTime - elapsedSinceStart);
    }
    const msTotal = remaining;
    const ms = Math.floor(msTotal % 1000);
    const sec = Math.floor((msTotal / 1000) % 60);
    const min = Math.floor((msTotal / (1000 * 60)) % 60);
    const hr = Math.floor(msTotal / (1000 * 60 * 60));

    const hh = String(hr).padStart(2, '0');
    const mm = String(min).padStart(2, '0');
    const ss = String(sec).padStart(2, '0');
    timeStr = `${hh}:${mm}:${ss}`;
    msStr = '.' + String(ms).padStart(3, '0');
  }

  // Choose Font Style Family
  let primaryFontFamily = '"Orbitron", monospace';
  let genericFontLabel = 'digital';
  
  if (settings.style === 'terminal' || settings.style === 'led') {
    primaryFontFamily = '"JetBrains Mono", monospace';
    genericFontLabel = 'mono';
  } else if (settings.style === 'elegant') {
    primaryFontFamily = 'Georgia, "Times New Roman", serif';
    genericFontLabel = 'serif';
  } else if (settings.style === 'digital') {
    primaryFontFamily = '"Inter", sans-serif';
    genericFontLabel = 'sans';
  } else if (settings.style === 'cyberpunk') {
    primaryFontFamily = '"Orbitron", monospace';
    genericFontLabel = 'digital';
  }

  // 3. Render specific widget styles
  if (settings.style === 'analog' && mode === 'clock') {
    // Draw Elegant Analog Clock Dial
    const cx = width / 2;
    const cy = height / 2 + (settings.showDate ? -10 : 0);
    const radius = Math.min(cx, cy) * 0.85;

    // Outer Glowing Ring
    ctx.shadowBlur = settings.glowEffect ? 15 : 0;
    ctx.shadowColor = theme.primary;
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset shadow

    // Dial markings (ticks)
    ctx.fillStyle = theme.secondary;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6;
      const x1 = cx + Math.sin(angle) * (radius - 5);
      const y1 = cy - Math.cos(angle) * (radius - 5);
      const x2 = cx + Math.sin(angle) * (radius - 12);
      const y2 = cy - Math.cos(angle) * (radius - 12);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = i % 3 === 0 ? theme.primary : theme.secondary;
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.stroke();
    }

    // Smooth second sweep (interpolates using milliseconds for gorgeous continuous rotations)
    const smoothSecond = seconds + milliseconds / 1000;
    const secondAngle = (smoothSecond * Math.PI) / 30;
    const minuteAngle = ((minutes + smoothSecond / 60) * Math.PI) / 30;
    const hourAngle = (((hours % 12) + minutes / 60 + smoothSecond / 3600) * Math.PI) / 6;

    // Hour Hand
    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(hourAngle) * (radius * 0.5), cy - Math.cos(hourAngle) * (radius * 0.5));
    ctx.stroke();

    // Minute Hand
    ctx.strokeStyle = theme.text;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(minuteAngle) * (radius * 0.75), cy - Math.cos(minuteAngle) * (radius * 0.75));
    ctx.stroke();

    // Second Hand (Thin custom theme accent)
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - Math.sin(secondAngle) * (radius * 0.15), cy + Math.cos(secondAngle) * (radius * 0.15)); // offset counterweight
    ctx.lineTo(cx + Math.sin(secondAngle) * (radius * 0.82), cy - Math.cos(secondAngle) * (radius * 0.82));
    ctx.stroke();

    // Center point cap
    ctx.fillStyle = theme.bg;
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Draw compact digital date and millisecond readout at center bottom
    if (settings.showMilliseconds) {
      ctx.fillStyle = theme.primary;
      ctx.font = '10px "Orbitron", monospace';
      const hoursPad = String(hours).padStart(2, '0');
      const minPad = String(minutes).padStart(2, '0');
      const secPad = String(seconds).padStart(2, '0');
      const msPad = String(milliseconds).padStart(3, '0');
      
      const fullDigitalStr = `${hoursPad}:${minPad}:${secPad}.${msPad}`;
      // Use a stable dummy string with digits replaced with '8' to calculate a perfectly locked layout bounding box
      const stableDigitalStr = fullDigitalStr.replace(/[0-9]/g, '8');
      ctx.textAlign = 'left';
      const digitalWidth = ctx.measureText(stableDigitalStr).width;
      ctx.fillText(fullDigitalStr, cx - digitalWidth / 2, cy + radius * 0.45);
    }
  } else {
    // ----------------------------------------------------
    // DIGITAL OR OTHER TEXT STYLE LAYOUT (Horizontal list)
    // ----------------------------------------------------
    
    // Configure layout sizes based on Canvas height to make it fully dynamic & resizable!
    const scaleFactor = height / 150; // Reference height 150px
    
    // Main Time text size
    const timeFontSize = Math.round(44 * scaleFactor * (settings.style === 'elegant' ? 0.95 : 1));
    const msFontSize = Math.round(22 * scaleFactor);
    const subTextFontSize = Math.round(11 * scaleFactor);

    // Glowing values
    if (settings.glowEffect) {
      ctx.shadowBlur = Math.round(12 * scaleFactor);
      ctx.shadowColor = theme.primary;
    } else {
      ctx.shadowBlur = 0;
    }

    // Main clock positioning
    ctx.textAlign = 'center';
    
    // If terminal, let's offset left to make it look like shell outputs!
    if (settings.style === 'terminal') {
      ctx.textAlign = 'left';
      // Draw fake terminal header
      ctx.fillStyle = '#10b981';
      ctx.font = `${Math.round(10 * scaleFactor)}px "JetBrains Mono", monospace`;
      ctx.fillText(`frankie-pc@win-desktop:~$ clock --precision -ms`, 15, 38 * scaleFactor);

      // Main Time output
      ctx.font = `${timeFontSize}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#ffffff';
      
      const textX = 15;
      const textY = height / 2 + (20 * scaleFactor);
      ctx.fillText(timeStr, textX, textY);
      
      // Compute correct time text width BEFORE changing the canvas font context size
      const timeWidth = ctx.measureText(timeStr).width;
      
      if (settings.showMilliseconds) {
        ctx.fillStyle = theme.primary;
        ctx.font = `${msFontSize}px "JetBrains Mono", monospace`;
        ctx.fillText(msStr, textX + timeWidth + 4, textY - (2 * scaleFactor));
      }

      // Check font size for msStr measurement
      let msWidth = 0;
      if (settings.showMilliseconds) {
        ctx.font = `${msFontSize}px "JetBrains Mono", monospace`;
        msWidth = ctx.measureText(msStr).width;
      }

      // Draw cursor blinking
      const totalWidthForCursor = textX + timeWidth + (settings.showMilliseconds ? msWidth + 8 : 10);
      if (Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillStyle = theme.primary;
        ctx.fillRect(totalWidthForCursor, textY - timeFontSize * 0.8, 8 * scaleFactor, timeFontSize * 0.9);
      }

      // Terminal extra line - clean English Date
      if (settings.showDate || settings.showDayOfWeek) {
        ctx.fillStyle = theme.secondary;
        ctx.font = `${Math.round(10 * scaleFactor)}px "JetBrains Mono", monospace`;
        const options: Intl.DateTimeFormatOptions = {};
        if (settings.showDate) {
          options.year = 'numeric';
          options.month = 'short';
          options.day = 'numeric';
        }
        if (settings.showDayOfWeek) {
          options.weekday = 'short';
        }
        const bottomTextStr = targetDate.toLocaleDateString('en-US', options);
        ctx.fillText(bottomTextStr, 15, textY + (22 * scaleFactor));
      }
    } else {
      // CENTERED (default layout)
      ctx.fillStyle = theme.text;
      
      // Calculate split rendering to offset milliseconds nicely or keep combined
      // We measure layout dimensions with a static replacement string (replacing all variable-width digits with '8')
      // to completely pin the starting horizontal coordinates and eliminate 100% of millisecond-level vibration/jitter.
      let measuredMainWidth = 0;
      ctx.font = `${timeFontSize}px ${primaryFontFamily}`;
      const stableTimeStr = timeStr.replace(/[0-9]/g, '8');
      measuredMainWidth = ctx.measureText(stableTimeStr).width;

      let measuredMsWidth = 0;
      if (settings.showMilliseconds) {
        ctx.font = `${msFontSize}px ${primaryFontFamily}`;
        const stableMsStr = msStr.replace(/[0-9]/g, '8');
        measuredMsWidth = ctx.measureText(stableMsStr).width;
      }

      // Calculate starting x to keep both block cleanly centered
      const totalCombinedWidth = measuredMainWidth + (settings.showMilliseconds ? measuredMsWidth + 4 : 0);
      const startX = (width - totalCombinedWidth) / 2;

      // Draw original main text
      ctx.textAlign = 'left';
      ctx.fillStyle = theme.text;
      ctx.font = `${timeFontSize}px ${primaryFontFamily}`;
      
      const centerY = height / 2 + (settings.showDate ? 12 * scaleFactor : 18 * scaleFactor);
      ctx.fillText(timeStr, startX, centerY);

      // Measure the actual layout main width BEFORE we switch font size to msFontSize
      const actualMainWidth = ctx.measureText(timeStr).width;

      // Draw Milliseconds (with custom secondary theme colors for stunning aesthetics!)
      // Place relative to the current actual time string's measured width to keep spacing exact.
      if (settings.showMilliseconds) {
        ctx.fillStyle = theme.primary;
        ctx.font = `${msFontSize}px ${primaryFontFamily}`;
        // Draw slightly higher to mimic superscripts if elegant or cyberpunk, else center
        const msY = (settings.style === 'elegant' || settings.style === 'cyberpunk') ? centerY - (8 * scaleFactor) : centerY;
        ctx.fillText(msStr, startX + actualMainWidth + 4, msY);
      }

      // 4. Render bottom metadata bar (Date, Lunar calendar and Timezone)
      ctx.textAlign = 'center';
      
      // Collect bottom info strings
      let bottomText = '';
      if (settings.showDate) {
        const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
        if (settings.showDayOfWeek) {
          options.weekday = 'short';
        }
        bottomText = targetDate.toLocaleDateString('en-US', options);
      } else if (settings.showDayOfWeek) {
        bottomText = targetDate.toLocaleDateString('en-US', { weekday: 'long' });
      }

      // Display Timezone indicator if custom
      if (settings.timeZone !== 'local') {
        const parts = settings.timeZone.split('/');
        const city = parts[parts.length - 1].replace('_', ' ');
        const separator = bottomText ? ' • ' : '';
        bottomText += `${separator}${city}`;
      }

      if (bottomText) {
        ctx.fillStyle = theme.secondary;
        ctx.font = `${subTextFontSize}px ${primaryFontFamily}`;
        // Draw the subtitle
        ctx.fillText(bottomText, width / 2, centerY + (28 * scaleFactor));
      }
    }
  }

  // Draw battery indicator or ornamental details for Led / Cyberpunk
  if (settings.style === 'led') {
    ctx.shadowBlur = 0;
    // Draw tiny faux LCD battery frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(width - 35, 10, 24, 11);
    ctx.fillStyle = theme.primary;
    ctx.fillRect(width - 33, 12, 16, 7); // Active charging block
    ctx.fillRect(width - 11, 13, 2, 5); // battery nub
  }
}
