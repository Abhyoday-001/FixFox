"use client";

import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { 
  Terminal, ShieldAlert, Cpu, 
  Activity, ArrowRight, CheckCircle2, 
  RefreshCcw, AlertOctagon, Download, Flame, Bot
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API = "http://localhost:8002";

export default function Home() {
  const [appState, setAppState] = useState<"landing" | "api" | "deploying" | "dashboard">("landing");
  
  // Deploy State
  const [deployProgress, setDeployProgress] = useState(0);
  const [deployLogs, setDeployLogs] = useState<{msg: string, type: string}[]>([]);

  // Dashboard State
  const [services, setServices] = useState<any>({});
  const [stats, setStats] = useState<any>({ total_services: 0, alerts: 0, total_cost_per_hour: 0, total_savings: 0, memory_size: 0 });
  const [events, setEvents] = useState<any[]>([]);
  const [historyData, setHistoryData] = useState<any[]>([]);
  
  // Pipeline State
  const [selectedSvc, setSelectedSvc] = useState("");
  const [selectedChaos, setSelectedChaos] = useState("spike_latency");
  const [isExecuting, setIsExecuting] = useState(false);
  const [pipelineState, setPipelineState] = useState<any>({
    inject: "—", detect: "—", decide: "—", heal: "—", learn: "—"
  });
  const [detectResult, setDetectResult] = useState<any>(null);
  const [optResult, setOptResult] = useState<any>(null);

  // Chatbot State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsgs, setChatMsgs] = useState<{role: string, content: string}[]>([
    { role: "bot", content: "Hi! I'm the FIXFOX Anomaly Detector AI. I analyze your infrastructure telemetry using Isolation Forests and rule-based engines to confidently find hidden issues. How can I help?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMsgs, chatOpen]);

  // Initial Check
  useEffect(() => {
    fetch(`${API}/is-deployed`)
      .then(r => r.json())
      .then(d => {
        if (d.deployed) {
          // If already deployed, we could skip landing, but for demo we stay on landing.
        }
      })
      .catch(() => console.log("Backend not reachable yet"));
  }, []);

  // Polling
  useEffect(() => {
    if (appState !== "dashboard") return;
    const interval = setInterval(fetchDashboardData, 3000);
    return () => clearInterval(interval);
  }, [appState]);

  const fetchDashboardData = async () => {
    try {
      const [svcRes, statRes, evRes, histRes] = await Promise.all([
        fetch(`${API}/services`).then(r => r.json()),
        fetch(`${API}/stats`).then(r => r.json()),
        fetch(`${API}/events`).then(r => r.json()),
        fetch(`${API}/history`).then(r => r.json())
      ]);
      setServices(svcRes);
      setStats(statRes);
      setEvents([...evRes].reverse()); // latest first
      setHistoryData(histRes);
      if (Object.keys(svcRes).length > 0 && !selectedSvc) {
        setSelectedSvc(Object.keys(svcRes)[0]);
      }
    } catch(e) {}
  };

  const handleIntegrate = () => setAppState("api");
  
  const handleApiSubmit = (e: any) => {
    e.preventDefault();
    setAppState("deploying");
    runDeploySequence();
  };

  const runDeploySequence = async () => {
    const STEPS = [
      { pct: 10, msg: "Authenticating API Keys with FIXFOX...", type: "info" },
      { pct: 25, msg: "Connecting to Cloud Infrastructure...", type: "info" },
      { pct: 40, msg: "Deploying payment-service container...", type: "ok" },
      { pct: 50, msg: "Deploying auth-service container...", type: "ok" },
      { pct: 60, msg: "Deploying order-service container...", type: "ok" },
      { pct: 70, msg: "Initializing ML Isolation Forest Anomaly model...", type: "info" },
      { pct: 80, msg: "⚠ Warning: Critical anomalies detected in current infrastructure", type: "warn" },
      { pct: 95, msg: "Generating performance baseline...", type: "info" },
      { pct: 100, msg: "Deployment Complete. Accessing Dashboard.", type: "ok" },
    ];

    fetch(`${API}/deploy-system`, { method: "POST" }).catch(console.error);

    for (const step of STEPS) {
      await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
      setDeployProgress(step.pct);
      setDeployLogs(prev => [...prev, { msg: step.msg, type: step.type }]);
    }
    
    await new Promise(r => setTimeout(r, 1000));
    setAppState("dashboard");
    fetchDashboardData();
  };

  const handleDeploy = async () => {
    const name = prompt("Enter Service Name (e.g. auth-service, cache-node):");
    if (!name) return;
    
    setChatMsgs(prev => [...prev, { role: "bot", content: `⚡ Initializing deployment for **${name}**... Connecting to cloud control plane.` }]);
    
    try {
      const res = await fetch(`${API}/deploy-service`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, cpu: 20, memory: 30, latency: 10, traffic: 50 })
      }).then(r => r.json());
      
      setChatMsgs(prev => [...prev, { role: "bot", content: `✅ **${name}** deployed successfully! Service ID: ${res.service_id}. Live telemetry is now being piped to the dashboard.` }]);
      fetchDashboardData();
    } catch (e) {
      alert("Deployment failed. Backend service might be offline.");
    }
  };

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

  const runPipeline = async () => {
    if (!selectedSvc) return;
    setIsExecuting(true);
    setPipelineState({ inject: "—", detect: "—", decide: "—", heal: "—", learn: "—" });
    setDetectResult(null);
    setOptResult(null);

    try {
      // 1. Inject
      setPipelineState((p: any) => ({ ...p, inject: `Injecting ${selectedChaos}...` }));
      await fetch(`${API}/inject-chaos`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: selectedSvc, type: selectedChaos })
      });
      setPipelineState((p: any) => ({ ...p, inject: `✓ ${selectedChaos}` }));
      await fetchDashboardData();
      await sleep(800);

      // 2. Detect
      setPipelineState((p: any) => ({ ...p, detect: `Scanning...` }));
      const det = await fetch(`${API}/detect`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: selectedSvc })
      }).then(r => r.json());
      
      setDetectResult(det);
      setPipelineState((p: any) => ({ ...p, detect: `✓ ${det.anomaly} (${(det.confidence*100).toFixed(0)}%)` }));
      
      // Auto-update chatbot
      setChatMsgs(prev => [...prev, { role: "bot", content: `🚨 Detected anomaly on ${selectedSvc}: **${det.anomaly}**. Confidence Score: ${(det.confidence*100).toFixed(1)}%. Severity: ${det.severity.toUpperCase()}. Initiating decision engine...` }]);
      await sleep(800);

      // 3. Decide
      setPipelineState((p: any) => ({ ...p, decide: `Thinking...` }));
      const rec = await fetch(`${API}/recommend`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ anomaly: det.anomaly, confidence: det.confidence, service_id: selectedSvc, severity: det.severity })
      }).then(r => r.json());
      setOptResult({ action: rec.action, saving: rec.saving, reason: rec.reason });
      setPipelineState((p: any) => ({ ...p, decide: `✓ ${rec.action}` }));
      await sleep(600);

      // 4. Heal
      setPipelineState((p: any) => ({ ...p, heal: `Healing...` }));
      const opt = await fetch(`${API}/optimize`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ anomaly: det.anomaly, confidence: det.confidence, service_id: selectedSvc, severity: det.severity })
      }).then(r => r.json());
      setPipelineState((p: any) => ({ ...p, heal: `✓ Saved ₹${opt.saving}` }));
      
      setChatMsgs(prev => [...prev, { role: "bot", content: `✅ Healed ${selectedSvc} using action **${rec.action}**. Service restored to stable condition. Saved you ₹${opt.saving}/hour! 💸` }]);
      await fetchDashboardData();
      await sleep(500);

      // 5. Learn
      setPipelineState((p: any) => ({ ...p, learn: `Logging...` }));
      await sleep(400);
      setPipelineState((p: any) => ({ ...p, learn: `✓ Stored` }));

    } catch (e) {
      console.error(e);
      alert("Pipeline error. Ensure backend is running.");
    }
    setIsExecuting(false);
  };

  const downloadReport = () => {
    window.open(`${API}/generate-report`, "_blank");
  };

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    setChatMsgs(prev => [...prev, { role: "user", content: chatInput }]);
    const query = chatInput;
    setChatInput("");
    
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query })
      }).then(r => r.json());
      setChatMsgs(prev => [...prev, { role: "bot", content: res.reply }]);
    } catch(e) {
      setChatMsgs(prev => [...prev, { role: "bot", content: "Error connecting to anomaly engine." }]);
    }
  };

  // ══════════════════════════════════════
  // RENDER LANDING
  // ══════════════════════════════════════
  if (appState === "landing") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a0f1e] text-slate-900 dark:text-white flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#d95a2e]/10 blur-[100px] rounded-full animate-pulse-orange" />
        
        <motion.div initial={{y: 20, opacity:0}} animate={{y:0, opacity:1}} className="text-center z-10">
          <div className="flex justify-center mb-8">
            <div className="relative w-32 h-32 p-3 bg-white dark:bg-white/5 rounded-[40px] border-2 border-[#d95a2e]/20 shadow-2xl flex items-center justify-center group overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-br from-[#d95a2e]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
               <img src="/logo.png" alt="FIXFOX Logo" className="w-24 h-24 object-contain relative z-10 group-hover:rotate-6 transition-transform" />
            </div>
          </div>
          <h1 className="text-7xl font-black tracking-tighter mb-4 flex items-center justify-center gap-3">
            <span className="text-slate-900 dark:text-white">FIX</span>
            <span className="text-[#d95a2e]">FOX</span>
          </h1>
          <p className="text-xl text-slate-500 dark:text-gray-400 mb-10 max-w-lg mx-auto font-medium leading-relaxed">
            The Autonomous <span className="text-slate-900 dark:text-white font-bold">Infrastructural OS</span>. <br/>
            Self-detecting. Self-healing. High ROI.
          </p>
          <button 
            onClick={handleIntegrate}
            className="px-10 py-5 bg-[#d95a2e] hover:bg-[#c2410c] text-white font-black text-xl rounded-2xl shadow-[0_20px_40px_rgba(217,90,46,0.3)] hover:shadow-[0_25px_50px_rgba(217,90,46,0.4)] hover:-translate-y-1 transition-all active:scale-95 uppercase tracking-widest"
          >
            Integrate Cluster
          </button>
        </motion.div>
      </div>
    );
  }

  // ══════════════════════════════════════
  // RENDER API KEY INPUT
  // ══════════════════════════════════════
  if (appState === "api") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a0f1e] text-slate-900 dark:text-white flex items-center justify-center relative overflow-hidden">
         <motion.form 
            initial={{scale: 0.95, opacity:0}} animate={{scale:1, opacity:1}}
            onSubmit={handleApiSubmit}
            className="w-full max-w-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 p-8 rounded-2xl shadow-2xl z-10"
         >
            <h2 className="text-2xl font-bold mb-2">Connect Infrastructure</h2>
            <p className="text-sm text-slate-500 dark:text-gray-400 mb-6">Enter your API / IAM credentials to allow FixFox to monitor and optimize your cloud.</p>
            
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-gray-500 uppercase tracking-widest mb-1 block">Cloud Provider</label>
                <select className="w-full bg-slate-100 dark:bg-[#1a2332] border border-slate-200 dark:border-white/10 rounded-lg p-3 text-sm focus:border-[#d95a2e] outline-none">
                  <option>AWS (Amazon Web Services)</option>
                  <option>GCP (Google Cloud)</option>
                  <option>Azure</option>
                  <option>Kubernetes Cluster</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-gray-500 uppercase tracking-widest mb-1 block">API Key / Assume Role</label>
                <input required type="password" placeholder="AKIAIOSFODNN7EXAMPLE" className="w-full bg-slate-100 dark:bg-[#1a2332] border border-slate-200 dark:border-white/10 rounded-lg p-3 text-sm focus:border-[#d95a2e] outline-none" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-gray-500 uppercase tracking-widest mb-1 block">Region Endpoint</label>
                <input required type="text" placeholder="us-east-1" className="w-full bg-slate-100 dark:bg-[#1a2332] border border-slate-200 dark:border-white/10 rounded-lg p-3 text-sm focus:border-[#d95a2e] outline-none" />
              </div>
            </div>

            <button type="submit" className="w-full py-3 bg-[#d95a2e] font-bold rounded-xl hover:bg-[#c2410c] transition-colors flex justify-center items-center gap-2">
              Authorize Connection <ArrowRight size={18} />
            </button>
         </motion.form>
      </div>
    );
  }

  // ══════════════════════════════════════
  // RENDER DEPLOYING
  // ══════════════════════════════════════
  if (appState === "deploying") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a0f1e] text-slate-900 dark:text-white flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
            <RefreshCcw className="animate-spin text-[#d95a2e]" /> System Integration in Progress
          </h2>
          
          <div className="h-2 w-full bg-slate-100 dark:bg-[#1a2332] rounded-full overflow-hidden mb-8">
            <motion.div className="h-full bg-gradient-to-r from-[#d95a2e] to-[#f59e0b]" style={{ width: `${deployProgress}%` }} />
          </div>

          <div className="bg-slate-50 dark:bg-[#0a0f1e] rounded-xl p-4 font-mono text-xs border border-slate-200 dark:border-white/5 h-[300px] overflow-y-auto flex flex-col gap-2">
            {deployLogs.map((log, i) => (
              <motion.div key={i} initial={{opacity:0, x:-10}} animate={{opacity:1, x:0}} className={`
                ${log.type === 'ok' ? 'text-green-400' : log.type === 'warn' ? 'text-yellow-400' : log.type === 'error' ? 'text-red-400' : 'text-blue-400'}
              `}>
                <span className="text-slate-500 dark:text-gray-500">[{new Date().toISOString().split('T')[1].slice(0,8)}]</span> {log.msg}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════
  // RENDER DASHBOARD
  // ══════════════════════════════════════
  return (
    <main className="flex min-h-screen bg-slate-50 dark:bg-[#0a0f1e] font-grotesk text-slate-900 dark:text-white selection:bg-[#d95a2e]/30">
      <Sidebar onDeploy={handleDeploy} />
      <div className="flex-1 ml-[240px] flex flex-col h-screen overflow-hidden">
        <TopBar />
        
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-[1400px] mx-auto space-y-8 pb-32">
            
            {/* Header & Stats */}
            <div className="flex justify-between items-end bg-white dark:bg-white/5 p-8 rounded-[32px] border border-slate-200 dark:border-white/10 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#d95a2e]/5 blur-3xl rounded-full -mr-20 -mt-20" />
              <div className="relative z-10 flex items-center gap-6">
                 <div className="w-20 h-20 bg-white dark:bg-white/5 p-2 rounded-3xl border border-slate-200 dark:border-white/10 flex items-center justify-center shadow-lg">
                    <img src="/logo.png" alt="Icon" className="w-14 h-14 object-contain" />
                 </div>
                 <div>
                    <h1 className="text-4xl font-black tracking-tighter">Executive <span className="text-[#d95a2e]">Dashboard</span></h1>
                    <p className="text-slate-500 dark:text-gray-400 text-sm mt-1 font-medium italic">High-Fidelity Telemetry · Autonomous Agent Active</p>
                 </div>
              </div>
              <button onClick={downloadReport} className="flex items-center gap-2 bg-[#d95a2e] text-white hover:bg-[#c2410c] px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-[#d95a2e]/20 active:scale-95 relative z-10">
                <Download size={16} /> Export Report
              </button>
            </div>

            <div className="grid grid-cols-5 gap-4">
               {[
                 { label: "Total Services", val: stats.total_services, col: "text-blue-400" },
                 { label: "Active Alerts", val: stats.alerts, col: "text-red-400" },
                 { label: "Est. Cost/Hr", val: `₹${stats.total_cost_per_hour?.toFixed(0) || 0}`, col: "text-yellow-400" },
                 { label: "Total Savings", val: `₹${stats.total_savings?.toFixed(0) || 0}`, col: "text-green-400" },
                 { label: "AI Memory Ops", val: stats.memory_size, col: "text-purple-400" },
               ].map((s, i) => (
                 <div key={i} className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/5 rounded-2xl p-5 shadow-sm">
                   <div className="text-[10px] font-bold text-slate-500 dark:text-gray-500 uppercase tracking-widest">{s.label}</div>
                   <div className={`text-3xl font-mono font-bold mt-2 ${s.col}`}>{s.val}</div>
                 </div>
               ))}
            </div>

            <div className="grid grid-cols-[1fr_350px] gap-8">
              
              {/* Left Column (Services + Logs) */}
              <div className="space-y-8">
                
                {/* Services Table */}
                <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-2xl">
                   <div className="text-[12px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest border-b border-slate-200 dark:border-white/5 pb-4 mb-4 flex items-center justify-between">
                     <span>Infrastructure Graph</span>
                     <span className="flex items-center gap-2 text-[10px] text-green-400 animate-pulse"><Activity size={10} /> Live Monitoring</span>
                   </div>
                   <div className="overflow-x-auto">
                     <table className="w-full text-left text-sm border-separate border-spacing-y-2">
                       <thead>
                         <tr className="text-slate-500 dark:text-gray-500 text-[10px] uppercase tracking-wider">
                             <th className="pb-3 px-4 font-semibold">Service</th>
                             <th className="pb-3 font-semibold">Status</th>
                             <th className="pb-3 font-semibold">CPU Utilization</th>
                             <th className="pb-3 font-semibold">Memory Load</th>
                             <th className="pb-3 font-semibold">Latency</th>
                             <th className="pb-3 font-semibold text-right pr-4">Cost/Hr</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-0 font-mono text-xs">
                          {Object.entries(services).map(([id, s]: [string, any]) => {
                             let stClass = "bg-green-500/10 text-green-400";
                             let stText = "HEALTHY";
                             if (s.status === "crashed") { stClass="bg-red-500/10 text-red-500"; stText="CRITICAL"; }
                             else if (s.status === "stopped") { stClass="bg-gray-500/10 text-slate-400"; stText="INACTIVE"; }
                             else if (s.chaos_applied) { stClass="bg-yellow-500/10 text-yellow-500"; stText="DEGRADED"; }

                             return (
                                <tr key={id} className="bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all rounded-xl overflow-hidden group">
                                  <td className="py-4 px-4 flex items-center gap-3">
                                    <div className={`w-2.5 h-2.5 rounded-full shadow-lg ${stText==='HEALTHY'?'bg-green-500 shadow-green-500/20':'bg-red-500 shadow-red-500/20 animate-pulse'}`} />
                                    <div>
                                      <div className="font-sans font-bold text-slate-900 dark:text-white group-hover:text-[#d95a2e] transition-colors">{s.name}</div>
                                      <div className="text-[10px] text-gray-500">{id}</div>
                                    </div>
                                  </td>
                                  <td className="py-4"><span className={`px-2.5 py-1 rounded-full text-[9px] font-black tracking-tighter ${stClass}`}>{stText}</span></td>
                                  <td className="py-4 min-w-[150px]">
                                    <div className="flex items-center gap-3">
                                      <div className="flex-1 h-2.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden shadow-inner relative">
                                        <motion.div 
                                          initial={{ width: 0 }}
                                          animate={{ width: `${Math.min(s.cpu, 100)}%` }}
                                          className={`h-full transition-all duration-700 ease-out ${s.cpu > 80 ? 'bg-gradient-to-r from-red-600 to-red-400 shadow-[0_0_12px_rgba(239,68,68,0.6)]' : s.cpu > 50 ? 'bg-gradient-to-r from-yellow-500 to-yellow-300' : 'bg-gradient-to-r from-green-600 to-green-400 shadow-[0_0_12px_rgba(34,197,94,0.3)]'}`} 
                                        />
                                      </div>
                                      <span className="w-10 text-right font-bold text-slate-700 dark:text-gray-300 tabular-nums">{s.cpu.toFixed(0)}%</span>
                                    </div>
                                  </td>
                                  <td className="py-4 min-w-[150px]">
                                    <div className="flex items-center gap-3">
                                      <div className="flex-1 h-2.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden shadow-inner relative">
                                        <motion.div 
                                          initial={{ width: 0 }}
                                          animate={{ width: `${Math.min(s.memory, 100)}%` }}
                                          className={`h-full transition-all duration-700 ease-out ${s.memory > 80 ? 'bg-gradient-to-r from-purple-600 to-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.6)]' : s.memory > 50 ? 'bg-gradient-to-r from-blue-500 to-blue-300' : 'bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)]'}`} 
                                        />
                                      </div>
                                      <span className="w-10 text-right font-bold text-slate-700 dark:text-gray-300 tabular-nums">{s.memory.toFixed(0)}%</span>
                                    </div>
                                  </td>
                                  <td className="py-4 font-bold text-slate-700 dark:text-gray-300 tabular-nums">{s.latency.toFixed(0)}<span className="text-[10px] ml-0.5 text-gray-500">ms</span></td>
                                  <td className="py-4 text-right pr-4 font-bold text-[#d95a2e] tabular-nums">₹{s.cost_per_hour.toFixed(0)}</td>
                                </tr>
                             );
                          })}
                        </tbody>
                     </table>
                   </div>
                </div>

                {/* Event Logs & History in a Grid */}
                <div className="grid grid-cols-2 gap-8">
                  {/* Telemetry Logs */}
                  <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/5 rounded-2xl p-6 h-[350px] flex flex-col shadow-xl">
                    <div className="text-[12px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-4 shrink-0 flex items-center gap-2">
                       <Terminal size={14} className="text-[#d95a2e]" /> Telemetry Stream
                    </div>
                    <div className="flex-1 overflow-y-auto font-mono text-[11px] space-y-1 custom-scrollbar">
                       {events.map((e, i) => (
                         <div key={i} className="flex gap-3 text-slate-600 dark:text-gray-300 border-b border-slate-200 dark:border-white/5 pb-1.5 pt-0.5">
                            <span className="text-gray-500 shrink-0 font-bold opacity-60">{new Date(e.ts * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span>
                            <span className={e.msg.includes('Action') ? 'text-green-400 font-bold' : e.msg.includes('Chaos') ? 'text-yellow-500 font-bold italic' : 'text-slate-600 dark:text-gray-300'}>{e.msg}</span>
                         </div>
                       ))}
                    </div>
                  </div>

                  {/* Healing History Table */}
                  <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/5 rounded-2xl p-6 h-[350px] flex flex-col shadow-xl">
                    <div className="text-[12px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest border-b border-slate-200 dark:border-white/5 pb-4 mb-4 flex items-center gap-2">
                       <ShieldAlert size={14} className="text-green-400" /> Resolution Ledger
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="text-slate-500 dark:text-gray-500 text-[10px] uppercase font-bold tracking-widest sticky top-0 bg-white dark:bg-[#111827] z-10">
                             <th className="pb-3 px-2">Service</th>
                             <th className="pb-3 text-right">Saved</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-mono text-xs">
                          {historyData.map((h, i) => (
                            <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                              <td className="py-2.5 px-2">
                                <div className="font-sans font-bold text-slate-900 dark:text-white">{h.service}</div>
                                <div className="text-[10px] text-red-400/80 truncate">{h.anomaly} → {h.action}</div>
                              </td>
                              <td className="py-2.5 text-right font-black text-green-400">₹{h.saving}</td>
                            </tr>
                          ))}
                          {historyData.length === 0 && (
                            <tr>
                              <td colSpan={2} className="py-12 text-center text-slate-500 dark:text-gray-500 text-[10px] italic border-none uppercase tracking-widest opacity-50">Empty Archive</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
              
              {/* Right Column (Control Panel) */}
              <div className="space-y-6">
                
                {/* Chaos Injector */}
                <div className="bg-white dark:bg-[#111827] border border-[#d95a2e]/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(217,90,46,0.1)] relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-[#d95a2e]/10 blur-3xl group-hover:bg-[#d95a2e]/20 transition-all duration-500" />
                  <div className="text-[12px] font-black text-[#d95a2e] uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                    <div className="w-1.5 h-1.5 bg-[#d95a2e] rounded-full animate-ping" />
                    Chaos Engine V2.0
                  </div>
                  
                  <div className="space-y-4 relative z-10">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Target Service</label>
                      <select value={selectedSvc} onChange={e=>setSelectedSvc(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs font-bold font-mono outline-none focus:ring-1 focus:ring-[#d95a2e] transition-all cursor-pointer">
                        <option value="" disabled>Select Target</option>
                        {Object.keys(services).map(k => <option key={k} value={k}>{services[k].name.toUpperCase()}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Stress Vector</label>
                      <select value={selectedChaos} onChange={e=>setSelectedChaos(e.target.value)} className="w-full bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs font-bold font-mono outline-none focus:ring-1 focus:ring-red-500 transition-all cursor-pointer">
                        <option value="spike_latency">⏳ SPIKE LATENCY</option>
                        <option value="cpu_overload">🔥 CPU OVERLOAD</option>
                        <option value="mem_exhausted">🧠 MEM EXHAUSTED</option>
                        <option value="service_dead">💀 SERVICE DEAD</option>
                        <option value="network_loss">🌐 NETWORK LOSS</option>
                        <option value="traffic_flood">📈 TRAFFIC FLOOD</option>
                        <option value="storage_full">💾 STORAGE FULL</option>
                        <option value="idle_drain">📉 IDLE DRAIN</option>
                        <option value="api_error">🚫 API 500 ERROR</option>
                        <option value="db_lock">🔒 DATABASE LOCK</option>
                      </select>
                    </div>

                    <button 
                      onClick={runPipeline}
                      disabled={isExecuting}
                      className="w-full mt-4 p-4 bg-[#d95a2e] hover:bg-[#c2410c] text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_10px_20px_rgba(217,90,46,0.3)] hover:shadow-[0_15px_25px_rgba(217,90,46,0.4)] hover:-translate-y-0.5 disabled:opacity-50 disabled:translate-y-0 flex justify-center items-center gap-3 active:scale-95"
                    >
                      {isExecuting ? <RefreshCcw size={16} className="animate-spin" /> : <Flame size={16} />} 
                      {isExecuting ? "Stabilizing Pipeline..." : "Execute Chaos & Self-Heal"}
                    </button>
                  </div>
                </div>

                {/* Pipeline visualizer */}
                <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/5 rounded-2xl p-6 shadow-xl">
                   <div className="text-[12px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-widest mb-6 border-b border-slate-200 dark:border-white/5 pb-3">
                     Autonomic Cycle
                   </div>
                   <div className="space-y-2.5 font-mono text-[10px]">
                     {[
                       { k: 'inject', label: '01 INJECT' },
                       { k: 'detect', label: '02 SCAN' },
                       { k: 'decide', label: '03 DECIDE' },
                       { k: 'heal', label: '04 RESOLVE' },
                       { k: 'learn', label: '05 PERSIST' }
                     ].map(s => {
                       const v = pipelineState[s.k];
                       const active = v !== "—" && !v.startsWith("✓");
                       const done = v.startsWith("✓");
                       return (
                         <div key={s.k} className={`flex justify-between items-center p-3 rounded-xl border-l-4 transition-all duration-300 ${active ? 'bg-blue-500/10 border-blue-500 text-blue-400 translate-x-1' : done ? 'bg-green-500/10 border-green-500 text-green-400' : 'bg-slate-50 dark:bg-white/5 border-transparent text-slate-400 opacity-60'}`}>
                           <span className="font-black tracking-tighter">{s.label}</span>
                           <span className="font-bold truncate max-w-[170px] bg-black/20 px-2 py-1 rounded text-[9px]">{v}</span>
                         </div>
                       )
                     })}
                   </div>

                   {/* Quick Insight Panel */}
                   {optResult && (
                      <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="mt-6 p-5 bg-gradient-to-br from-green-600/20 to-green-400/10 border border-green-500/30 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-20"><CheckCircle2 size={40} /></div>
                        <div className="text-[10px] text-green-400 font-black uppercase tracking-[0.2em] mb-1">Financial ROI Saved</div>
                        <div className="text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tighter tabular-nums">₹{optResult.saving} <span className="text-sm font-normal text-slate-500">/hr</span></div>
                        <div className="text-[11px] text-slate-600 dark:text-gray-400 leading-relaxed font-sans font-medium line-clamp-3">{optResult.reason}</div>
                      </motion.div>
                   )}
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chatbot */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {chatOpen && (
             <motion.div 
               initial={{ opacity:0, y:20, scale:0.95 }} 
               animate={{ opacity:1, y:0, scale:1 }}
               exit={{ opacity:0, y:20, scale:0.95 }}
               className="absolute bottom-20 right-0 w-[400px] h-[550px] bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.4)] rounded-3xl flex flex-col overflow-hidden backdrop-blur-xl"
             >
               <div className="bg-gradient-to-r from-[#d95a2e] to-[#c2410c] p-5 flex items-center justify-between shadow-lg relative z-10">
                 <div className="flex items-center gap-3 text-white font-black text-sm uppercase tracking-widest">
                   <div className="p-1.5 bg-white/20 rounded-lg"><Bot size={20} /></div>
                   Anomaly AI Engine
                 </div>
                 <button onClick={() => setChatOpen(false)} className="text-white/60 hover:text-white transition-colors bg-white/10 p-1.5 rounded-full">✕</button>
               </div>
               
               <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar bg-slate-50 dark:bg-[#0a0f1e]/50">
                 {chatMsgs.map((m, i) => (
                   <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                     <div className={`max-w-[85%] p-4 rounded-3xl text-[13px] leading-relaxed shadow-sm ${m.role === 'user' ? 'bg-[#3b82f6] text-white rounded-br-none font-medium' : 'bg-white dark:bg-[#111827] border border-slate-100 dark:border-white/10 text-slate-800 dark:text-gray-200 rounded-bl-none font-medium whitespace-pre-wrap'}`}>
                       {m.content}
                     </div>
                   </div>
                 ))}
                 <div ref={chatEndRef} />
               </div>

               <form onSubmit={sendChat} className="p-4 bg-white dark:bg-[#111827] border-t border-slate-100 dark:border-white/10 flex gap-3 items-center">
                 <input 
                   type="text" 
                   value={chatInput} 
                   onChange={e=>setChatInput(e.target.value)}
                   placeholder="Analyze patterns or trigger mitigation..." 
                   className="flex-1 bg-slate-50 dark:bg-[#0a0f1e] border border-slate-200 dark:border-white/10 rounded-2xl px-5 py-3.5 text-xs font-medium outline-none focus:ring-2 focus:ring-[#d95a2e]/50 transition-all font-sans"
                 />
                 <button type="submit" className="bg-[#d95a2e] p-3.5 rounded-2xl text-white hover:bg-[#c2410c] shadow-lg shadow-[#d95a2e]/20 transition-all active:scale-90 flex-shrink-0"><ArrowRight size={18} /></button>
               </form>
             </motion.div>
          )}
        </AnimatePresence>
        
        <button 
          onClick={() => setChatOpen(!chatOpen)}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-[0_15px_30px_rgba(217,90,46,0.4)] transition-all relative overflow-hidden group ${chatOpen ? 'bg-white dark:bg-[#111827] text-[#d95a2e] ring-2 ring-[#d95a2e]' : 'bg-[#d95a2e] text-white hover:scale-105 active:scale-95'}`}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          {chatOpen ? <span className="text-2xl font-black">✕</span> : <Bot size={28} />}
        </button>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(155, 155, 155, 0.2); border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(217, 90, 46, 0.4); }
        @keyframes pulse-orange {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.2; }
        }
        .animate-pulse-orange { animation: pulse-orange 4s infinite ease-in-out; }
      `}</style>
    </main>
  );
}
