// Types for the Precision Desktop Clock App

export type ClockStyle = 'digital' | 'analog' | 'terminal' | 'cyberpunk' | 'led' | 'elegant';

export type ThemeColor = 'emerald' | 'blue' | 'cyan' | 'amber' | 'red' | 'purple' | 'white';

export interface ClockSettings {
  style: ClockStyle;
  color: ThemeColor;
  showMilliseconds: boolean;
  use24Hour: boolean;
  sizeMode: 'pip-compact' | 'pip-square' | 'pip-micro' | 'custom';
  customWidth: number;
  customHeight: number;
  watermarkText: string;
  showDate: boolean;
  showDayOfWeek: boolean;
  showLunar: boolean; // Traditional Chinese Lunar representation / friendly labels
  timeZone: string;
  glowEffect: boolean;
}

export interface StopwatchState {
  isRunning: boolean;
  startTime: number;
  elapsedTime: number;
  laps: number[];
}

export interface TimerState {
  isRunning: boolean;
  duration: number; // in milliseconds
  remainingTime: number; // in milliseconds
  initialDuration: number; // in milliseconds
}
