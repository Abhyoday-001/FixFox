"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  BarChart3, 
  Settings,
  HelpCircle,
  Plus
} from "lucide-react";

import Image from "next/image";

const navItems = [
  { label: "Dashboard", icon: BarChart3, href: "/" },
  { label: "Settings", icon: Settings, href: "/settings" },
];

interface SidebarProps {
  onDeploy?: () => void;
}

export function Sidebar({ onDeploy }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className="w-[240px] bg-white dark:bg-[#0a0f1e] border-r border-slate-200 dark:border-white/10 h-screen fixed flex flex-col shrink-0 z-50 p-6 shadow-xl">
      <div className="mb-10 flex items-center gap-3 justify-center">
        <Link href="/" className="flex font-black tracking-tighter text-3xl text-slate-900 dark:text-white items-center gap-2 group transition-all">
          <div className="relative w-12 h-12 overflow-hidden rounded-xl border border-slate-200 dark:border-white/10 p-1 group-hover:scale-110 transition-transform">
             <img src="/logo.png" alt="FIXFOX Logo" className="w-full h-full object-contain" />
          </div>
          <div className="flex flex-col -gap-1">
            <span className="text-xl leading-tight">FIX<span className="text-[#d95a2e]">FOX</span></span>
            <span className="text-[8px] tracking-[0.3em] font-black text-slate-400 uppercase">OS</span>
          </div>
        </Link>
      </div>

      <div className="text-[10px] font-black text-slate-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-6 px-3">
        Infrastructural OS
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-[13px] font-bold transition-all group ${
                isActive 
                  ? "bg-[#d95a2e]/10 text-[#d95a2e] border border-[#d95a2e]/20 shadow-sm" 
                  : "text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5"
              }`}
            >
              <item.icon size={18} className={isActive ? "text-[#d95a2e]" : "text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors"} />
              <span className="flex-1 uppercase tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-4 pt-6 mt-6 border-t border-slate-100 dark:border-white/5">
        <button 
          onClick={onDeploy}
          className="w-full bg-[#d95a2e] hover:bg-[#c2410c] text-white py-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest shadow-[0_8px_20px_rgba(217,90,46,0.2)] transition-all active:scale-95 group"
        >
          <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" />
          <span>Deploy New</span>
        </button>
        
        <Link 
          href="/help"
          className="flex items-center gap-3 px-4 py-3 text-[13px] font-bold text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-all rounded-2xl hover:bg-slate-50 dark:hover:bg-white/5"
        >
          <HelpCircle size={18} className="text-slate-400" />
          <span className="uppercase tracking-tight">Support</span>
        </Link>
      </div>
    </div>
  );
}
