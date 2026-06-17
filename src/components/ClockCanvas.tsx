import { useEffect, useRef, useState } from 'react';
import { ClockSettings, StopwatchState, TimerState } from '../types';
import { drawClockCanvas } from '../utils/clockDrawer';
import { Tv, ExternalLink, HelpCircle, Check, Info } from 'lucide-react';

interface ClockCanvasProps {
  settings: ClockSettings;
  mode: 'clock' | 'stopwatch' | 'timer';
  stopwatch: StopwatchState;
  timer: TimerState;
}

export default function ClockCanvas({ settings, mode, stopwatch, timer }: ClockCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isInPiP, setIsInPiP] = useState(false);
  const [pipError, setPipError] = useState<string | null>(null);
  const [pipSuccess, setPipSuccess] = useState(false);

  // Determine width and height based on set values
  let width = 450;
  let height = 150;

  if (settings.sizeMode === 'pip-compact') {
    width = 400;
    height = 120;
  } else if (settings.sizeMode === 'pip-square') {
    width = 300;
    height = 300;
  } else if (settings.sizeMode === 'pip-micro') {
    width = 320;
    height = 60;
  } else if (settings.sizeMode === 'custom') {
    width = settings.customWidth;
    height = settings.customHeight;
  }

  // Effect to draw on canvas on requestAnimationFrame
  useEffect(() => {
    let animationId: number;

    const render = () => {
      if (canvasRef.current) {
        // Redraw canvas at full resolution
        drawClockCanvas(canvasRef.current, settings, mode, stopwatch, timer);
      }
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [settings, mode, stopwatch, timer]);

  // Handle PiP lifecycle events
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLeavePiP = () => {
      setIsInPiP(false);
      setPipSuccess(false);
    };

    video.addEventListener('leavepictureinpicture', handleLeavePiP);
    
    return () => {
      video.removeEventListener('leavepictureinpicture', handleLeavePiP);
    };
  }, []);

  // Request Picture-in-Picture
  const togglePictureInPicture = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) {
      setPipError('時鐘渲染引擎尚未就緒，請稍後再試。');
      return;
    }

    // Check if PiP is supported
    if (!document.pictureInPictureEnabled) {
      setPipError('此瀏覽器不支援子母畫面（最上層顯示）功能，建議使用 Chrome 或 Microsoft Edge。');
      return;
    }

    try {
      setPipError(null);

      // If already in PiP, exit
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsInPiP(false);
        setPipSuccess(false);
        return;
      }

      // Capture canvas stream at 60fps
      // Note: Firefox might need a slightly different syntax or handles stream capturing natively.
      const stream = (canvas as any).captureStream ? (canvas as any).captureStream(60) : (canvas as any).mozCaptureStream ? (canvas as any).mozCaptureStream(60) : null;
      
      if (!stream) {
        throw new Error('無法從視窗畫布捕捉視訊串流');
      }

      // Assign to video element
      video.srcObject = stream;
      
      // Need to wait for video to load metadata and play before requesting PiP
      video.onloadedmetadata = async () => {
        try {
          await video.play();
          await video.requestPictureInPicture();
          setIsInPiP(true);
          setPipSuccess(true);
          
          // Clear notification banner after 3 seconds
          setTimeout(() => setPipSuccess(false), 3000);
        } catch (playErr: any) {
          console.error('Play/PiP error:', playErr);
          setPipError(`無法啟動播放：${playErr?.message || '未知錯誤'}`);
        }
      };
    } catch (err: any) {
      console.error('PiP general error:', err);
      setPipError(`啟動最上層顯示失敗：${err?.message || '瀏覽器安全限制，需透過點擊手勢啟動。'}`);
    }
  };

  return (
    <div className="flex flex-col items-center w-full" id="clock-canvas-container">
      {/* 2D Canvas Renderer Frame */}
      <div 
        className="relative rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 border border-slate-700/60 bg-slate-950 p-[6px] group"
        style={{ width: '100%', maxWidth: `${width}px` }}
        id="canvas-scaler-wrapper"
      >
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="w-full h-auto block rounded-xl bg-[#090d16]"
          id="realtime-clock-canvas"
        />

        {/* Glow backdrop around the element */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-slate-900 via-slate-950 to-slate-900 opacity-60 rounded-2xl pointer-events-none" />
      </div>

      {/* Hidden layout elements for Picture-in-Picture streaming */}
      <video
        ref={videoRef}
        muted
        playsInline
        autoPlay
        className="absolute w-[100px] h-[50px] opacity-0 -z-50 pointer-events-none"
        id="pip-hidden-video-buffer"
      />

      {/* Controls & Always-on-top Trigger */}
      <div className="mt-6 flex flex-col items-center w-full max-w-md gap-3" id="canvas-actions-panel">
        <button
          onClick={togglePictureInPicture}
          className={`w-full py-4 px-6 rounded-xl font-medium tracking-wide flex items-center justify-center gap-3 transition-all duration-300 transform active:scale-[0.98] cursor-pointer shadow-lg hover:shadow-xl ${
            isInPiP 
              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold' 
              : 'bg-emerald-500 hover:bg-emerald-600 text-white hover:-translate-y-0.5'
          }`}
          id="btn-pip-trigger"
        >
          <Tv size={20} className={isInPiP ? 'animate-pulse' : ''} />
          {isInPiP ? '關閉最上層子母畫面時鐘' : '啟用 Windows 最上層顯示 (桌面上層時鐘)'}
        </button>

        {/* Informative alert badges */}
        {pipSuccess && (
          <div className="w-full p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-fade-in" id="pip-success-alert">
            <Check size={14} className="shrink-0" />
            <span>🎉 最上層子母畫面時鐘已成功開啟！您現在可以任意拖曳、調整它的大小，並將其放在螢幕最上層（即使在玩遊戲或寫程式時也會保持最上層顯示）。</span>
          </div>
        )}

        {pipError && (
          <div className="w-full p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2 animate-fade-in" id="pip-error-alert">
            <Info size={14} className="shrink-0" />
            <span>{pipError}</span>
          </div>
        )}

        <div className="text-slate-400 text-xs text-center flex items-center justify-center gap-2 px-4 select-none mt-1" id="pip-tips">
          <Info size={13} className="text-slate-500 shrink-0" />
          <span>子母畫面視窗是 Windows 系統級別的最上層，拖曳邊框即可**任意縮放**時鐘尺寸！</span>
        </div>
      </div>
    </div>
  );
}
