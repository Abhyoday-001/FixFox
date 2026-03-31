"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { 
  ArrowLeft, 
  MapPin, 
  Settings as SettingsIcon, 
  Zap, 
  Bell, 
  Monitor, 
  User,
  Power,
  CheckCircle2,
  Lock,
  ChevronRight
} from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const [toggles, setToggles] = useState({
    autoExecute: false,
    autoLogging: true,
    predictiveDrift: true,
    emergencyBurn: false,
    smsAlerts: true,
    logExport: true,
  });

  const toggle = (key: keyof typeof toggles) => {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <main className="flex min-h-screen bg-[#f3f4f6] font-grotesk text-[#111827]">
      <Sidebar />
      <div className="flex-1 ml-[240px] flex flex-col">
        <TopBar />
        
        <div className="flex-1 p-10 max-w-[1000px] mx-auto w-full space-y-12">
          
          {/* Header */}
          <div className="flex items-center gap-6">
            <Link 
              href="/" 
              className="w-11 h-11 rounded-2xl bg-white border border-[#e5e7eb] flex items-center justify-center text-[#6b7280] hover:text-[#111827] hover:border-[#d95a2e]/30 shadow-fox-soft transition-all"
            >
              <ArrowLeft size={20} />
            </Link>
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-[#d95a2e] uppercase tracking-widest">CONFIGURATION</div>
              <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_280px] gap-12">
            
            <div className="space-y-10">
              {/* Section: Ground Station Links */}
              <section className="space-y-5">
                <div className="flex items-center gap-2">
                  <MapPin size={18} className="text-[#d95a2e]" />
                  <h2 className="text-[13px] font-bold text-[#111827] uppercase tracking-widest">Ground Station Links</h2>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { name: "Houston (NASA JSC)", status: "Active", latency: "42ms", active: true },
                    { name: "Baikonur (Roscosmos)", status: "Standby", latency: "--", active: false },
                  ].map((station) => (
                    <div 
                      key={station.name}
                      className={`p-6 rounded-3xl border transition-all ${
                        station.active 
                          ? "bg-white border-[#d95a2e]/20 shadow-fox-card ring-1 ring-[#d95a2e]/5" 
                          : "bg-[#f9fafb] border-[#e5e7eb] opacity-70"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-sm">{station.name}</span>
                        <div className={`w-2 h-2 rounded-full ${station.active ? "bg-[#d95a2e]" : "bg-[#d1d5db]"}`} />
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase transition-colors">
                        <span className={station.active ? "text-[#d95a2e]" : "text-[#9ca3af]"}>
                          {station.status}
                        </span>
                        <span className="text-[#9ca3af] font-mono">{station.latency}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Section: Automation */}
              <section className="space-y-5">
                <div className="flex items-center gap-2">
                  <Power size={18} className="text-[#d95a2e]" />
                  <h2 className="text-[13px] font-bold text-[#111827] uppercase tracking-widest">Automation</h2>
                </div>
                
                <div className="bg-white border border-[#e5e7eb] rounded-3xl shadow-fox-card overflow-hidden divide-y divide-[#f3f4f6]">
                  {[
                    { label: "Auto-execute minor corrections", desc: "Allows AI to trigger thrusters for drifts < 0.5g", key: "autoExecute" as const },
                    { label: "Anomaly auto-logging", desc: "Automatically create data logs for gravitational spikes", key: "autoLogging" as const },
                    { label: "Predictive drift modeling", desc: "Run orbital path simulations 48hr in advance", key: "predictiveDrift" as const },
                    { label: "Emergency burn authorization", desc: "Grant system-level power to execute evacuation burns", key: "emergencyBurn" as const, danger: true },
                  ].map((row) => (
                    <div key={row.key} className={`p-6 flex items-center justify-between transition-colors hover:bg-[#fcfcfd]`}>
                      <div className="space-y-1">
                        <div className="text-[14px] font-bold text-[#111827]">{row.label}</div>
                        <div className="text-[12px] text-[#6b7280]">{row.desc}</div>
                      </div>
                      <button 
                        onClick={() => toggle(row.key)}
                        className={`w-11 h-6 rounded-full relative transition-all duration-300 shadow-sm ${
                          toggles[row.key] 
                            ? row.danger ? "bg-[#ef4444]" : "bg-[#d95a2e]" 
                            : "bg-[#e5e7eb]"
                        }`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-300 ${toggles[row.key] ? "left-6" : "left-1"}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-8">
              {/* Profile Card */}
              <div className="p-6 bg-white border border-[#e5e7eb] rounded-3xl shadow-fox-card flex flex-col items-center text-center space-y-4">
                 <div className="w-20 h-20 rounded-2xl bg-[#f3f4f6] flex items-center justify-center text-3xl font-extrabold text-[#d95a2e] border-2 border-white shadow-fox-soft transition-all group-hover:scale-105">
                    MK
                 </div>
                 <div className="space-y-1">
                    <h3 className="text-xl font-bold">Maya K.</h3>
                    <p className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-widest">Station Commander</p>
                 </div>
                 <button className="w-full py-2.5 bg-[#f9fafb] border border-[#e5e7eb] rounded-xl text-xs font-bold text-[#111827] hover:bg-[#f3f4f6] transition-all">
                    Manage Profile
                 </button>
              </div>

              {/* Security Status */}
              <div className="p-6 bg-[#111827] text-white rounded-3xl space-y-4 relative overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#d95a2e]/20 flex items-center justify-center">
                    <Lock size={16} className="text-[#d95a2e]" />
                  </div>
                  <h3 className="text-sm font-bold">Security</h3>
                </div>
                <div className="space-y-3">
                   <div className="flex justify-between items-center text-[11px]">
                      <span className="text-white/50 font-medium">Auto-lock (15m)</span>
                      <span className="text-[#10b981] font-bold uppercase">Active</span>
                   </div>
                   <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-[#d95a2e] w-[60%]" />
                   </div>
                </div>
              </div>
            </aside>
          </div>

        </div>
      </div>
    </main>
  );
}
