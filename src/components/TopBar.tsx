import React from 'react';
import { Download, Sparkles } from 'lucide-react';

interface TopBarProps {
  onDownload: () => void;
}

export default function TopBar({ onDownload }: TopBarProps) {
  return (
    <header 
      id="app-header"
      className="h-16 border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md flex items-center justify-between sticky top-0 z-30"
    >
      <div id="logo-container" className="flex items-center gap-3">
        <div id="logo-icon-bg" className="bg-sky-500 text-white p-2 rounded-xl shadow-sm flex items-center justify-center">
          <Sparkles id="logo-icon" className="w-5 h-5" />
        </div>
        <div>
          <h1 id="logo-text" className="font-sans text-lg font-bold tracking-tight text-slate-800">
            SpaceStyler
          </h1>
          <p id="logo-subtext" className="font-sans text-xs text-slate-400 font-medium -mt-1">
            3D Room Planner MVP
          </p>
        </div>
      </div>

      <button
        id="btn-download-design"
        onClick={onDownload}
        className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-all duration-200 active:scale-95 cursor-pointer"
      >
        <Download id="btn-download-icon" className="w-4 h-4" />
        <span id="btn-download-label">Download Design</span>
      </button>
    </header>
  );
}
