"use client";

import { useEffect, useState } from "react";
import { Bell, Search, Settings, ChevronRight, Moon, Sun } from "lucide-react";

export function TopBar() {
  const [isDark, setIsDark] = useState(true);
  
  useEffect(() => {
    // Sync with html class on mount (hackathon quick setup)
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleDark = () => {
    const root = document.documentElement;
    if (root.classList.contains('dark')) {
      root.classList.remove('dark');
      setIsDark(false);
    } else {
      root.classList.add('dark');
      setIsDark(true);
    }
  };

  const [met, setMet] = useState("04:32:17");

  useEffect(() => {
    const timer = setInterval(() => {
      setMet(prev => {
        const [h, m, s] = prev.split(":").map(Number);
        let newS = s + 1;
        let newM = m;
        let newH = h;
        if (newS >= 60) { newS = 0; newM += 1; }
        if (newM >= 60) { newM = 0; newH += 1; }
        return [newH, newM, newS].map(v => v.toString().padStart(2, "0")).join(":");
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-[64px] border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a0f1e] px-8 flex items-center justify-between sticky top-0 z-[40] w-full">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 border border-[#f3f4f6] rounded-full group cursor-pointer hover:border-[#d95a2e]/20 transition-all">
          <div className="w-1.5 h-1.5 rounded-full bg-[#d95a2e] animate-pulse-orange shadow-[0_0_8px_rgba(217,90,46,0.3)]" />
          <span className="text-[11px] font-bold text-[#374151] tracking-widest uppercase">Platform · Active</span>
          <div className="w-[1px] h-3 bg-[#e5e7eb]" />
          <span className="text-[11px] font-mono text-[#d95a2e] font-bold">Uptime {met}</span>
        </div>
        
        <div className="flex items-center gap-2 text-[12px] font-medium text-[#9ca3af]">
          <span>Dashboard</span>
          <ChevronRight size={12} />
          <span className="text-slate-900 dark:text-white">Overview</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative group">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#d95a2e] transition-colors" />
          <input 
            type="text" 
            placeholder="Search telemetry..." 
            className="h-9 w-64 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl pl-9 pr-4 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#d95a2e]/30 transition-all text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-4">
          <button className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-all group">
            <Bell size={18} className="text-slate-500 group-hover:text-slate-900 dark:text-gray-400 dark:group-hover:text-white" />
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-[8px] font-black text-white rounded-full border-2 border-white dark:border-[#0a0f1e] flex items-center justify-center shadow-lg">
              2
            </span>
          </button>
          
          <button onClick={toggleDark} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-all group">
            {isDark ? <Sun size={18} className="text-slate-500 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white" /> : <Moon size={18} className="text-slate-500 hover:text-slate-900" />}
          </button>

          <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-all group border border-transparent hover:border-slate-200 dark:hover:border-white/10">
            <Settings size={18} className="text-slate-500 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white" />
          </button>
        </div>

        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#d95a2e]/30 transition-all group">
          <div className="w-full h-full bg-slate-200 dark:bg-[#d95a2e]/20 flex items-center justify-center font-bold text-[10px] text-slate-600 dark:text-[#d95a2e] group-hover:bg-[#d95a2e]/30 transition-all">MK</div>
        </div>
      </div>
    </header>
  );
}
