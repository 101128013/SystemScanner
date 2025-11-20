import { Minus, Square, X } from 'lucide-react';

export default function TitleBar() {
  return (
    <div className="drag-region h-14 flex items-center justify-between px-6 select-none">
      <div className="flex items-center space-x-3 opacity-0">
        {/* Hidden placeholder to balance layout if needed, or just empty */}
      </div>
      
      <div className="no-drag flex items-center space-x-2">
        <button
          onClick={() => window.electronAPI.minimizeWindow()}
          className="w-10 h-10 hover:bg-white/10 rounded-xl transition-colors flex items-center justify-center group"
          title="Minimize"
        >
          <Minus className="w-5 h-5 text-dark-400 group-hover:text-dark-50" />
        </button>
        <button
          onClick={() => window.electronAPI.maximizeWindow()}
          className="w-10 h-10 hover:bg-white/10 rounded-xl transition-colors flex items-center justify-center group"
          title="Maximize"
        >
          <Square className="w-4 h-4 text-dark-400 group-hover:text-dark-50" />
        </button>
        <button
          onClick={() => window.electronAPI.closeWindow()}
          className="w-10 h-10 hover:bg-red-500 rounded-xl transition-colors flex items-center justify-center group"
          title="Close"
        >
          <X className="w-5 h-5 text-dark-400 group-hover:text-white" />
        </button>
      </div>
    </div>
  );
}
