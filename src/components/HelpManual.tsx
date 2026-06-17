import { HelpCircle, ExternalLink, HelpCircle as Question, CheckCircle, Info } from 'lucide-react';

export default function HelpManual() {
  return (
    <div className="bg-zinc-900/80 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl space-y-6" id="help-manual-root">
      
      {/* Title */}
      <div className="flex items-center gap-2.5 pb-2 border-b border-white/5" id="help-header">
        <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
          <HelpCircle size={18} />
        </div>
        <div className="select-none">
          <h3 className="text-zinc-100 font-bold text-sm">Windows 最上層浮動時鐘使用教學</h3>
          <p className="text-[11px] text-zinc-400">了解如何最大化利用本機系統級最上層時鐘</p>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="help-body">
        
        {/* Left column - instructions */}
        <div className="space-y-4" id="help-left-col">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-1.5 select-none animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              如何啟用並釘選最上層 (Always on Top)
            </h4>
            <ol className="list-decimal pl-4 text-xs text-zinc-300 space-y-1.5">
              <li>設定您喜愛的<strong>時鐘樣式、霓虹色彩字體與外觀尺寸</strong>。</li>
              <li>點擊網頁中央的 <strong>「啟用 Windows 最上層顯示 (桌面上層時鐘)」</strong> 按鈕。</li>
              <li>瀏覽器將自動彈出 <strong>子母畫面 (Picture-in-Picture) 浮動視窗</strong>。</li>
              <li>該時鐘視窗具有本機系統最高優先權，將<strong>恆久保持在所有應用程式最上層</strong>（即使開啟遊戲、Word、Visual Studio Code 也不會被遮擋）！</li>
            </ol>
          </div>

          <div className="space-y-1">
            <h4 className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-1.5 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              如何自訂視窗大小 (Resize Window)
            </h4>
            <p className="text-xs text-zinc-300 leading-relaxed">
              本產品完全相容 Windows Natively 拖曳：將滑鼠游標移至浮出的小時鐘視窗<strong>邊角或側邊</strong>，即可任意手動拖曳其寬高，放大縮小。您可以將它縮成一個超迷你橫條，完美隱藏在螢幕邊框，或放大成巨大的計時看板！
            </p>
          </div>
        </div>

        {/* Right column - Tips & Tricks */}
        <div className="space-y-4" id="help-right-col">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-cyan-400 uppercase flex items-center gap-1.5 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              專業玩家與程式設計師的完美場景 (Best Cases)
            </h4>
            <ul className="list-disc pl-4 text-xs text-zinc-300 space-y-1.5">
              <li><strong>極速跑秒碼錶：</strong>在玩遊戲、競速或跑測試脚本時，開啟極準毫秒碼錶並置頂，分秒必爭不漏看！</li>
              <li><strong>番茄鐘工作法：</strong>開啟倒數計時器（設定 25 分鐘），鎖定在螢幕邊緣，隨時追蹤您的專注時間。</li>
              <li><strong>多時區監控：</strong>在夜間與國外團隊開會或炒股時，可切換紐約或倫敦時區，浮於最前面。</li>
            </ul>
          </div>

          <div className="p-3 bg-[#0c0c0e] rounded-xl border border-white/5 flex items-start gap-2.5 text-xs text-zinc-400 leading-relaxed" id="browser-support-alert">
            <Info size={14} className="text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-zinc-350">瀏覽器支援備註：</strong>
              本產品使用 HTML5 Canvas 搭配高規 Picture-in-Picture 流媒體串流引擎。支援 <strong>Google Chrome, Microsoft Edge, Opera, Safari</strong>。
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
