"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, Bot, HelpCircle, Cpu, Sliders, CheckSquare, AlertOctagon, 
  TrendingUp, RefreshCw, DollarSign, Activity, ShieldCheck
} from "lucide-react";

interface Role {
  id: number;
  name: string;
  mode: string;
  autonomy_pct: number;
  approval_required: boolean;
  ai_model: string;
  escalation_rules: string;
  status: string;
  efficiency: number;
  cost_savings: number;
}

export default function AIWorkforceCenter() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  
  // Aggregate stats
  const [stats, setStats] = useState({
    ai_count: 0,
    hybrid_count: 0,
    human_count: 0,
    average_efficiency: 0,
    total_savings: 0,
    ai_adoption_score: 0
  });

  const fetchRolesAndStats = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/workforce");
      const statRes = await fetch("http://localhost:8000/api/workforce/efficiency");
      if (res.ok && statRes.ok) {
        const rolesData = await res.json();
        const statsData = await statRes.json();
        setRoles(rolesData);
        setStats(statsData);
      }
    } catch (err) {
      console.log("Failed to fetch roles context", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRolesAndStats();
  }, []);

  const updateRoleField = async (roleId: number, field: keyof Role, value: any) => {
    setUpdatingId(roleId);
    try {
      const res = await fetch(`http://localhost:8000/api/workforce/${roleId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value })
      });
      if (res.ok) {
        // Log event
        await fetch("http://localhost:8000/api/execution/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event_type: "Story Approved",
            details: `Workforce Center modified role ID ${roleId}: ${String(field)} set to ${value}.`
          })
        });

        fetchRolesAndStats();
      }
    } catch (err) {
      console.error("Failed to update role parameters", err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">LOADING COGNITIVE WORKFORCE REGISTRIES...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Page Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            AI Workforce Center
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Global workforce cockpit. Instantly transition roles, map autonomy thresholds, assign LLMs, and audit performance yields.
          </p>
        </div>
        <button 
          onClick={fetchRolesAndStats}
          className="flex items-center gap-2 px-4 py-2 bg-[#060c18] border border-white/5 hover:border-secondary hover:text-secondary rounded-lg text-xs font-mono transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5" /> REFRESH MATRIX
        </button>
      </div>

      {/* Stats Summary widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-500 uppercase">AI Adoption Score</span>
          <div className="text-2xl font-bold text-accent mt-1">{stats.ai_adoption_score}%</div>
        </div>
        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-500 uppercase">Active Savings Yield</span>
          <div className="text-2xl font-bold text-secondary mt-1">${stats.total_savings.toLocaleString()}</div>
        </div>
        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-500 uppercase">Average Efficiency</span>
          <div className="text-2xl font-bold text-white mt-1">{stats.average_efficiency}%</div>
        </div>
        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-500 uppercase">Total Active Roles</span>
          <div className="text-2xl font-bold text-white mt-1">
            {stats.ai_count + stats.hybrid_count + stats.human_count} Roles
          </div>
        </div>
      </div>

      {/* Grid of Workforce Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {roles.map((role) => (
          <div 
            key={role.id} 
            className={`glass-card p-6 rounded-xl border relative overflow-hidden transition-all duration-300 ${
              role.status === "Blocked" 
                ? "border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.05)]" 
                : role.status === "Waiting Approval" 
                ? "border-amber-500/20"
                : "border-white/5"
            }`}
          >
            {/* Status indicator top-right */}
            <div className="absolute top-6 right-6 flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${
                role.status === "Active" ? "bg-accent shadow-[0_0_8px_#00ffb2]" :
                role.status === "Blocked" ? "bg-rose-500 shadow-[0_0_8px_#ef4444]" :
                "bg-amber-500 shadow-[0_0_8px_#f59e0b]"
              }`}></span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300">{role.status}</span>
            </div>

            {/* Role Header */}
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl ${
                role.mode === "AI" ? "bg-accent/10 text-accent border border-accent/20" :
                role.mode === "Hybrid" ? "bg-secondary/10 text-secondary border border-secondary/20" :
                "bg-primary/10 text-primary border border-primary/20"
              }`}>
                {role.mode === "Human" ? <Users className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{role.name}</h3>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  EFFICIENCY: <span className="text-white font-bold">{role.efficiency}%</span> 
                  {role.cost_savings > 0 && <span className="text-accent ml-2">(${role.cost_savings} SAVED)</span>}
                </p>
              </div>
            </div>

            {/* Mode Switcher toggles */}
            <div className="mt-6 grid grid-cols-3 gap-2 bg-[#060c18] p-1 rounded-lg border border-white/5">
              {["Human", "AI", "Hybrid"].map((m) => (
                <button
                  key={m}
                  disabled={updatingId === role.id}
                  onClick={() => updateRoleField(role.id, "mode", m)}
                  className={`py-2 px-3 rounded-md text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    role.mode === m 
                      ? m === "AI" ? "bg-accent text-black font-bold shadow-[0_0_10px_rgba(0,255,178,0.3)]" :
                        m === "Hybrid" ? "bg-secondary text-black font-bold shadow-[0_0_10px_rgba(0,229,255,0.3)]" :
                        "bg-primary text-white font-bold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Expandable settings (Disabled in Human Mode) */}
            <div className={`mt-6 space-y-4 pt-6 border-t border-white/5 transition-opacity duration-300 ${
              role.mode === "Human" ? "opacity-25 pointer-events-none" : "opacity-100"
            }`}>
              
              {/* Autonomy slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono text-slate-400">
                  <span className="flex items-center gap-1.5"><Sliders className="h-3.5 w-3.5 animate-pulse" /> AI AUTONOMY LIMIT</span>
                  <span className="text-white font-bold">{role.autonomy_pct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={role.autonomy_pct}
                  disabled={role.mode === "Human" || updatingId === role.id}
                  onChange={(e) => updateRoleField(role.id, "autonomy_pct", parseInt(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-secondary"
                />
              </div>

              {/* Approval gate level & AI model */}
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 uppercase flex items-center gap-1.5">
                    <CheckSquare className="h-3.5 w-3.5" /> Approval Level
                  </label>
                  <select
                    value={role.approval_required ? "true" : "false"}
                    disabled={role.mode === "Human" || updatingId === role.id}
                    onChange={(e) => updateRoleField(role.id, "approval_required", e.target.value === "true")}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded p-2 focus:border-secondary focus:outline-none"
                  >
                    <option value="true">GOVERNED (REQUIRED)</option>
                    <option value="false">UNGOVERNED (FULL AUTO)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 uppercase flex items-center gap-1.5">
                    <Cpu className="h-3.5 w-3.5" /> LLM Model Assignment
                  </label>
                  <select
                    value={role.ai_model}
                    disabled={role.mode === "Human" || updatingId === role.id}
                    onChange={(e) => updateRoleField(role.id, "ai_model", e.target.value)}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded p-2 focus:border-secondary focus:outline-none"
                  >
                    <option value="qwen3:8b">qwen3:8b</option>
                    <option value="llama3">llama3</option>
                    <option value="deepseek-coder">deepseek-coder</option>
                  </select>
                </div>
              </div>

              {/* Escalation Rules */}
              <div className="space-y-1 text-xs font-mono">
                <label className="text-[10px] text-slate-500 uppercase flex items-center gap-1.5">
                  <AlertOctagon className="h-3.5 w-3.5 text-slate-400" /> Escalation rules
                </label>
                <input
                  type="text"
                  value={role.escalation_rules}
                  disabled={role.mode === "Human" || updatingId === role.id}
                  onBlur={(e) => updateRoleField(role.id, "escalation_rules", e.target.value)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRoles(prev => prev.map(r => r.id === role.id ? { ...r, escalation_rules: val } : r));
                  }}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded p-2 focus:outline-none focus:border-secondary font-sans"
                />
              </div>

            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
