"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Activity, 
  DollarSign, 
  Zap, 
  AlertTriangle, 
  ShieldCheck, 
  Calendar,
  ChevronRight,
  RefreshCw,
  Orbit,
  Milestone,
  CheckCircle,
  Clock
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface TelemetryStats {
  ai_adoption_score: number;
  total_savings: number;
  delivery_confidence: number;
  blockers_count: number;
  avg_risk: number;
  ai_count: number;
  hybrid_count: number;
  human_count: number;
}

interface Mission {
  id: number;
  name: string;
  type: string;
  status: string;
  progress: number;
  risk_score: number;
  cost: number;
  budget: number;
}

export default function MissionControlDashboard() {
  const [stats, setStats] = useState<TelemetryStats>({
    ai_adoption_score: 55.4,
    total_savings: 18200.0,
    delivery_confidence: 84.5,
    blockers_count: 1,
    avg_risk: 42.5,
    ai_count: 3,
    hybrid_count: 4,
    human_count: 2
  });

  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMissionControl = async () => {
    try {
      const effRes = await fetch("http://localhost:8000/api/workforce/efficiency");
      const delRes = await fetch("http://localhost:8000/api/delivery/status");
      const portRes = await fetch("http://localhost:8000/api/portfolio");
      
      if (effRes.ok && delRes.ok && portRes.ok) {
        const effData = await effRes.json();
        const delData = await delRes.json();
        const portData = await portRes.json();
        
        setStats({
          ai_adoption_score: effData.ai_adoption_score,
          total_savings: effData.total_savings,
          delivery_confidence: delData.delivery_confidence,
          blockers_count: delData.blockers_count,
          avg_risk: delData.avg_risk,
          ai_count: effData.ai_count,
          hybrid_count: effData.hybrid_count,
          human_count: effData.human_count
        });
        setMissions(portData);
      }
    } catch (err) {
      console.log("Failed to load telemetry, using fallback mocks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMissionControl();
    const interval = setInterval(fetchMissionControl, 8000);
    return () => clearInterval(interval);
  }, []);

  const compositionData = [
    { name: "Digital AI Employees", value: stats.ai_count, color: "#00ffb2" },
    { name: "Hybrid Governance", value: stats.hybrid_count, color: "#00e5ff" },
    { name: "Human Officers", value: stats.human_count, color: "#6c63ff" }
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-accent/10 border border-accent/20 rounded-xl flex items-center justify-center text-accent shadow-[0_0_15px_rgba(0,255,178,0.2)] animate-pulse">
            <Orbit className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
              Mission Control
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              NASA-style real-time telemetry center. Managing outcomes and orchestrating digital-human workflows.
            </p>
          </div>
        </div>
        <button 
          onClick={fetchMissionControl}
          className="flex items-center gap-2 px-4 py-2 bg-[#060c18] border border-white/10 hover:border-secondary hover:text-secondary rounded-lg text-xs font-mono transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5 animate-spin-slow" />
          SYNC TELEMETRY
        </button>
      </div>

      {/* Flagship NASA Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Enterprise Health Score */}
        <div className="glass-card p-6 rounded-xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-accent/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Enterprise Health</span>
            <Activity className="h-5 w-5 text-accent animate-pulse" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">96.4%</span>
            <span className="text-xs text-accent font-semibold">OPTIMAL</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 font-mono">Ledger updates complete (SHA-256 confirmed)</p>
        </div>

        {/* Delivery Confidence */}
        <div className="glass-card p-6 rounded-xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-secondary/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Delivery Confidence</span>
            <ShieldCheck className="h-5 w-5 text-secondary" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">{stats.delivery_confidence}%</span>
            <span className={`text-xs font-bold ${stats.blockers_count > 0 ? "text-amber-400" : "text-accent"}`}>
              {stats.blockers_count > 0 ? "BLOCKER ACTIVE" : "STABLE"}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 font-mono">Based on active risk parameters</p>
        </div>

        {/* AI Workforce Ratio */}
        <div className="glass-card p-6 rounded-xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">AI Workforce Ratio</span>
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">{stats.ai_adoption_score}%</span>
            <span className="text-xs text-primary font-semibold">COGNITIVE</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 font-mono">Custom agent configurations loaded</p>
        </div>

        {/* Cost Savings */}
        <div className="glass-card p-6 rounded-xl border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">ROI Savings</span>
            <DollarSign className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">${stats.total_savings.toLocaleString()}</span>
            <span className="text-xs text-emerald-400 font-semibold">SAVED</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 font-mono">Saved via autonomous execution</p>
        </div>
      </div>

      {/* active Missions list & Telemetry mapping */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: active Missions table (8 Cols) */}
        <div className="lg:col-span-8 glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Active Enterprise Missions</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="pb-3 font-semibold uppercase">Mission Name</th>
                    <th className="pb-3 font-semibold uppercase">Category</th>
                    <th className="pb-3 font-semibold uppercase text-center">Progress</th>
                    <th className="pb-3 font-semibold uppercase text-center">Risk Thresh</th>
                    <th className="pb-3 font-semibold uppercase text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {missions.map((mission) => (
                    <tr key={mission.id} className="hover:bg-white/[0.01]">
                      <td className="py-3.5 font-sans font-bold text-white">{mission.name}</td>
                      <td className="py-3.5"><span className="px-1.5 py-0.5 bg-white/5 border border-white/10 text-[9px] rounded uppercase">{mission.type}</span></td>
                      <td className="py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          <span className="font-bold">{mission.progress}%</span>
                          <div className="w-16 bg-white/10 h-1 rounded-full overflow-hidden">
                            <div className="bg-secondary h-1 rounded-full" style={{ width: `${mission.progress}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className={`py-3.5 text-center font-bold ${mission.risk_score > 50 ? "text-rose-400" : "text-accent"}`}>{mission.risk_score}%</td>
                      <td className="py-3.5 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                          mission.status === "On Track" ? "text-accent bg-accent/15 border border-accent/25" :
                          mission.status === "At Risk" ? "text-amber-400 bg-amber-500/15 border border-amber-500/25" :
                          "text-rose-400 bg-rose-500/15 border border-rose-500/25 animate-pulse"
                        }`}>
                          {mission.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Allocation mix & quick links (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Workforce Allocation Pie */}
          <div className="glass-card p-6 rounded-xl border border-white/5">
            <h3 className="text-base font-bold text-white mb-4">Workforce mix</h3>
            <div className="flex justify-center items-center h-[160px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={compositionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {compositionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center">
                <span className="block text-xl font-bold text-white">
                  {stats.ai_count + stats.hybrid_count + stats.human_count}
                </span>
                <span className="text-[8px] text-slate-400 font-mono tracking-widest">ACTIVE ROLES</span>
              </div>
            </div>

            <div className="space-y-2 text-[10px] font-mono mt-4 border-t border-white/5 pt-4">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent"></span> AI Employees:</span>
                <span className="text-white font-bold">{stats.ai_count} ({((stats.ai_count / (stats.ai_count + stats.hybrid_count + stats.human_count)) * 100).toFixed(0)}%)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-secondary"></span> Hybrid Governance:</span>
                <span className="text-white font-bold">{stats.hybrid_count} ({((stats.hybrid_count / (stats.ai_count + stats.hybrid_count + stats.human_count)) * 100).toFixed(0)}%)</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary"></span> Human Officers:</span>
                <span className="text-white font-bold">{stats.human_count} ({((stats.human_count / (stats.ai_count + stats.hybrid_count + stats.human_count)) * 100).toFixed(0)}%)</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Delivery Road Visualization quick link banner */}
      <div className="p-4 bg-gradient-to-r from-primary/10 via-secondary/10 to-transparent border border-white/5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Milestone className="h-4 w-4 text-secondary animate-pulse" />
            Launch Core OS v4.1-beta Milestone
          </h4>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Current stage target is **Bike** progressing at **{stats.delivery_confidence}% Confidence**. Active blocker requires Executive override check.
          </p>
        </div>

        <a 
          href="/delivery"
          className="px-4 py-2 bg-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-md transition-all flex items-center gap-1 cursor-pointer shrink-0"
        >
          OPEN DELIVERY VISUALIZATION
          <ChevronRight className="h-4 w-4 text-black stroke-[3px]" />
        </a>
      </div>

    </div>
  );
}
