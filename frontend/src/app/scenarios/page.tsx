"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Settings, 
  HelpCircle, 
  Activity, 
  TrendingDown, 
  CheckCircle,
  Play,
  RefreshCw,
  Info,
  Layers,
  ChevronRight
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";

interface ScenarioPrediction {
  cost: number;
  risk: number;
  quality: number;
  velocity: number;
  delivery_days: number;
  delivery_date: string;
}

export default function ScenarioPlanning() {
  const [predictions, setPredictions] = useState<Record<string, ScenarioPrediction>>({
    scenario_a: { cost: 120000, risk: 30, quality: 85, velocity: 60, delivery_days: 180, delivery_date: "2026-12-07" },
    scenario_b: { cost: 84000, risk: 32, quality: 88, velocity: 82, delivery_days: 131, delivery_date: "2026-10-16" },
    scenario_c: { cost: 52000, risk: 48, quality: 78, velocity: 110, delivery_days: 98, delivery_date: "2026-09-13" }
  });
  
  const [simulating, setSimulating] = useState(false);

  // Default Scenarios
  const scenarioA = {
    roles: { "PM": "Human", "QA": "Human", "Dev": "Human", "BA": "Human", "DevOps": "Human", "PO": "Human", "Architect": "Human" }
  };
  const scenarioB = {
    roles: { "PM": "Hybrid", "QA": "AI", "Dev": "Human", "BA": "AI", "DevOps": "Hybrid", "PO": "Human", "Architect": "Hybrid" }
  };
  const scenarioC = {
    roles: { "PM": "AI", "QA": "AI", "Dev": "Human", "BA": "AI", "DevOps": "AI", "PO": "AI", "Architect": "AI" }
  };

  const runSimulation = async () => {
    setSimulating(true);
    try {
      const res = await fetch("http://localhost:8000/api/scenarios/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario_a: scenarioA,
          scenario_b: scenarioB,
          scenario_c: scenarioC
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTimeout(() => {
          setPredictions(data);
          setSimulating(false);
        }, 1500);
      } else {
        setSimulating(false);
      }
    } catch (err) {
      console.error(err);
      setSimulating(false);
    }
  };

  const chartData = [
    { name: "Delivery Days", A: predictions.scenario_a.delivery_days, B: predictions.scenario_b.delivery_days, C: predictions.scenario_c.delivery_days },
    { name: "Risk Index", A: predictions.scenario_a.risk, B: predictions.scenario_b.risk, C: predictions.scenario_c.risk },
    { name: "Quality Score", A: predictions.scenario_a.quality, B: predictions.scenario_b.quality, C: predictions.scenario_c.quality },
    { name: "Velocity Rating", A: predictions.scenario_a.velocity, B: predictions.scenario_b.velocity, C: predictions.scenario_c.velocity }
  ];

  const costData = [
    { name: "Scenario A", Cost: predictions.scenario_a.cost, color: "#6c63ff" },
    { name: "Scenario B", Cost: predictions.scenario_b.cost, color: "#00e5ff" },
    { name: "Scenario C", Cost: predictions.scenario_c.cost, color: "#00ffb2" }
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Scenario Planning & Simulation
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Predict delivery timelines, project costs, operational risks, and final quality output based on workforce variations.
          </p>
        </div>

        <button
          onClick={runSimulation}
          disabled={simulating}
          className="flex items-center gap-2 py-2 px-5 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all disabled:opacity-50"
        >
          {simulating ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-black" />
          )}
          RUN MONTE CARLO SIMULATION
        </button>
      </div>

      {/* Grid: Scenario Configuration Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scenario A Card */}
        <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-xs font-mono text-primary font-bold">SCENARIO A (Standard)</span>
              <span className="px-1.5 py-0.5 bg-primary/10 border border-primary/20 text-primary text-[8px] font-mono rounded">HUMAN DOMINANT</span>
            </div>
            
            <div className="mt-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between"><span className="text-slate-400">PM Mode:</span><span className="text-white">Human</span></div>
              <div className="flex justify-between"><span className="text-slate-400">QA Mode:</span><span className="text-white">Human</span></div>
              <div className="flex justify-between"><span className="text-slate-400">BA Mode:</span><span className="text-white">Human</span></div>
              <div className="flex justify-between"><span className="text-slate-400">DevOps Mode:</span><span className="text-white">Human</span></div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/5 pt-4 text-xs font-mono space-y-1 bg-black/10 p-3 rounded-lg">
            <div className="flex justify-between"><span className="text-slate-400">Cost:</span><span className="text-white font-bold">${predictions.scenario_a.cost.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">ETA:</span><span className="text-primary font-bold">{predictions.scenario_a.delivery_days} Days</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Risk:</span><span className="text-emerald-400 font-bold">{predictions.scenario_a.risk}%</span></div>
          </div>
        </div>

        {/* Scenario B Card */}
        <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-xs font-mono text-secondary font-bold">SCENARIO B (Optimized)</span>
              <span className="px-1.5 py-0.5 bg-secondary/10 border border-secondary/20 text-secondary text-[8px] font-mono rounded">HYBRID WORKFORCE</span>
            </div>
            
            <div className="mt-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between"><span className="text-slate-400">PM Mode:</span><span className="text-secondary font-semibold">Hybrid</span></div>
              <div className="flex justify-between"><span className="text-slate-400">QA Mode:</span><span className="text-accent font-semibold">AI Agent</span></div>
              <div className="flex justify-between"><span className="text-slate-400">BA Mode:</span><span className="text-accent font-semibold">AI Agent</span></div>
              <div className="flex justify-between"><span className="text-slate-400">DevOps Mode:</span><span className="text-secondary font-semibold">Hybrid</span></div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/5 pt-4 text-xs font-mono space-y-1 bg-black/10 p-3 rounded-lg">
            <div className="flex justify-between"><span className="text-slate-400">Cost:</span><span className="text-white font-bold">${predictions.scenario_b.cost.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">ETA:</span><span className="text-secondary font-bold">{predictions.scenario_b.delivery_days} Days</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Risk:</span><span className="text-emerald-400 font-bold">{predictions.scenario_b.risk}%</span></div>
          </div>
        </div>

        {/* Scenario C Card */}
        <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-xs font-mono text-accent font-bold">SCENARIO C (Hyper Speed)</span>
              <span className="px-1.5 py-0.5 bg-accent/10 border border-accent/20 text-accent text-[8px] font-mono rounded font-bold">AI DOMINANT</span>
            </div>
            
            <div className="mt-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between"><span className="text-slate-400">PM Mode:</span><span className="text-accent font-semibold">AI Agent</span></div>
              <div className="flex justify-between"><span className="text-slate-400">QA Mode:</span><span className="text-accent font-semibold">AI Agent</span></div>
              <div className="flex justify-between"><span className="text-slate-400">BA Mode:</span><span className="text-accent font-semibold">AI Agent</span></div>
              <div className="flex justify-between"><span className="text-slate-400">DevOps Mode:</span><span className="text-accent font-semibold">AI Agent</span></div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/5 pt-4 text-xs font-mono space-y-1 bg-black/10 p-3 rounded-lg">
            <div className="flex justify-between"><span className="text-slate-400">Cost:</span><span className="text-white font-bold">${predictions.scenario_c.cost.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">ETA:</span><span className="text-accent font-bold">{predictions.scenario_c.delivery_days} Days</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Risk:</span><span className="text-rose-400 font-bold">{predictions.scenario_c.risk}%</span></div>
          </div>
        </div>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Metric Comparison Bar Chart */}
        <div className="glass-card p-6 rounded-xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-6">Workflow Metric Telemetry</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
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
                <Bar dataKey="A" name="Scenario A" fill="#6c63ff" />
                <Bar dataKey="B" name="Scenario B" fill="#00e5ff" />
                <Bar dataKey="C" name="Scenario C" fill="#00ffb2" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost comparison chart */}
        <div className="glass-card p-6 rounded-xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-6">Project Budget & Cost Forecasts</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip 
                  formatter={(val) => `$${Number(val).toLocaleString()}`}
                  contentStyle={{ 
                    backgroundColor: "#0a1428", 
                    borderColor: "rgba(255,255,255,0.08)",
                    borderRadius: "8px",
                    color: "#fff"
                  }}
                />
                <Bar dataKey="Cost" fill="#00e5ff" radius={[4, 4, 0, 0]}>
                  {costData.map((entry, index) => (
                    <Bar key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
