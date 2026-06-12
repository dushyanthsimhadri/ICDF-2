"use client";

import React, { useState, useEffect } from "react";
import { 
  Briefcase, 
  Sparkles, 
  ArrowRight, 
  AlertTriangle, 
  DollarSign, 
  Activity, 
  Cpu,
  Sliders,
  TrendingUp,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";

export default function ResourcePlanning() {
  const [globalAutonomy, setGlobalAutonomy] = useState(50);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Economic calculations based on global autonomy slider
  const humanRatio = 100 - globalAutonomy;
  const aiCost = Math.round(15000 * (globalAutonomy / 100));
  const humanCost = Math.round(85000 * (humanRatio / 100));
  const hybridCost = Math.round(30000 * (globalAutonomy / 100));
  
  const totalCost = humanCost + aiCost + hybridCost;
  const baselineCost = 135000;
  const costSavings = baselineCost - totalCost;
  const roi = Math.round((costSavings / (baselineCost || 1)) * 100);

  const costHistory = [
    { name: "Baseline", Human: 95000, AI: 5000, Hybrid: 35000 },
    { name: "Current State", Human: humanCost, AI: aiCost, Hybrid: hybridCost }
  ];

  const handleGlobalAutonomyOverride = async () => {
    setLoading(true);
    setSuccess(false);
    
    // Call endpoint for every role in workforce to update autonomy
    try {
      // Get all roles
      const rolesRes = await fetch("http://localhost:8000/api/workforce");
      if (rolesRes.ok) {
        const roles = await rolesRes.json();
        
        // Parallel PUT requests to update autonomy and mode
        const promises = roles.map(async (r: any) => {
          let mode = "Human";
          if (globalAutonomy >= 75) mode = "AI";
          else if (globalAutonomy >= 25) mode = "Hybrid";
          
          await fetch(`http://localhost:8000/api/workforce/${r.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              autonomy_pct: globalAutonomy,
              mode: mode
            })
          });
        });
        
        await Promise.all(promises);
        
        // Append execution event
        await fetch("http://localhost:8000/api/execution/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event_type: "Story Approved",
            details: `Executive globally scaled AI Autonomy Engine setting to ${globalAutonomy}%. Workforce OS updated.`
          })
        });

        setSuccess(true);
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Workforce Economics & Autonomy
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Track operational spending (Human, AI, Hybrid), efficiency savings, and configure global autonomy overrides.
          </p>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-accent/15 border border-accent/30 text-accent rounded-xl flex items-center gap-2 font-mono text-xs animate-bounce">
          <span>✅ Autonomy settings globally updated. Telemetry synced successfully.</span>
        </div>
      )}

      {/* Primary widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Human Workforce Cost</span>
          <div className="text-xl font-bold text-white mt-1">${humanCost.toLocaleString()}</div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">AI Workforce Cost</span>
          <div className="text-xl font-bold text-accent mt-1">${aiCost.toLocaleString()}</div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Cost Savings (SaaS)</span>
          <div className="text-xl font-bold text-accent mt-1">${costSavings.toLocaleString()}</div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Productivity ROI</span>
          <div className="text-xl font-bold text-secondary mt-1">+{roi}% ROI</div>
        </div>
      </div>

      {/* Simulator slider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Global Autonomy Override Slider (5 Cols) */}
        <div className="lg:col-span-5 glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between h-[340px]">
          <div>
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Sliders className="h-4.5 w-4.5 text-secondary animate-pulse" />
              AI Autonomy Engine
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Globally scale the autonomy threshold for every role across the entire organization.
            </p>

            <div className="space-y-4">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>AUTONOMY RANGE</span>
                <span className="text-white font-bold">{globalAutonomy}% Autonomy</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={globalAutonomy}
                onChange={(e) => setGlobalAutonomy(parseInt(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-secondary"
              />
              
              <div className="flex justify-between text-[9px] font-mono text-slate-500">
                <span>0% HUMAN</span>
                <span>50% HYBRID</span>
                <span>100% AUTONOMOUS</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleGlobalAutonomyOverride}
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
          >
            {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
            APPLY GLOBAL OVERRIDE
          </button>
        </div>

        {/* Right: Cost comparison chart (7 Cols) */}
        <div className="lg:col-span-7 glass-card p-6 rounded-xl border border-white/5">
          <h3 className="text-base font-bold text-white mb-6">Cost Breakdown Comparison ($)</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#0a1428", 
                    borderColor: "rgba(255,255,255,0.08)",
                    borderRadius: "8px",
                    color: "#fff"
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'Fira Code' }} />
                <Bar dataKey="Human" name="Human Cost" fill="#6c63ff" stackId="a" />
                <Bar dataKey="AI" name="AI Cost" fill="#00ffb2" stackId="a" />
                <Bar dataKey="Hybrid" name="Hybrid Cost" fill="#00e5ff" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
