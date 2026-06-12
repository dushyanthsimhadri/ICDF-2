"use client";

import React, { useState, useEffect } from "react";
import { 
  Briefcase, 
  FolderGit, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle,
  Plus,
  Loader2,
  RefreshCw,
  Info
} from "lucide-react";

interface PortfolioItem {
  id: number;
  name: string;
  type: string;
  status: string;
  progress: number;
  risk_score: number;
  cost: number;
  budget: number;
  dependencies: string;
}

export default function PortfolioWorkspace() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Creation form state
  const [name, setName] = useState("");
  const [type, setType] = useState("Project");
  const [budget, setBudget] = useState("100000");
  const [risk, setRisk] = useState("20");
  const [dependencies, setDependencies] = useState("");
  const [creating, setCreating] = useState(false);

  // Active view tabs: Executive View, Product View, Delivery View
  const [activeTab, setActiveTab] = useState("Executive");

  const fetchPortfolio = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/portfolio");
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (err) {
      console.error("Failed to load portfolio items", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setCreating(true);
    try {
      const parsedDeps = dependencies.split(",").map(d => d.trim()).filter(Boolean);
      const res = await fetch("http://localhost:8000/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          type: type,
          status: "On Track",
          progress: 0,
          risk_score: parseInt(risk),
          cost: 0,
          budget: parseFloat(budget),
          dependencies: JSON.stringify(parsedDeps)
        })
      });

      if (res.ok) {
        const newItem = await res.json();
        setItems(prev => [...prev, newItem]);
        setName("");
        setDependencies("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING PORTFOLIO WORKSPACE...</p>
      </div>
    );
  }

  // Helper to filter/display based on tabs
  const getStatusColor = (status: string) => {
    switch(status) {
      case "On Track": return "text-accent bg-accent/10 border-accent/20";
      case "At Risk": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "Critical": return "text-rose-400 bg-rose-500/10 border-rose-500/20";
      default: return "text-slate-400 bg-slate-500/10 border-slate-500/20";
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Portfolio Workspace
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Manage programs, projects, portfolios, and strategic initiatives. Monitor timelines and risks.
          </p>
        </div>

        {/* View Selection Tabs */}
        <div className="flex bg-[#060c18] border border-white/5 p-1 rounded-lg">
          {["Executive", "Product", "Delivery"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-1.5 px-4 rounded-md text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeTab === tab 
                  ? "bg-secondary text-black font-extrabold" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.toUpperCase()} VIEW
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Main Portfolio list (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {items.map((item) => {
              const depsList = JSON.parse(item.dependencies || "[]");
              return (
                <div key={item.id} className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between h-[230px]">
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-mono text-secondary uppercase tracking-widest">{item.type}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${getStatusColor(item.status)}`}>
                        {item.status.toUpperCase()}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mt-2 line-clamp-1">{item.name}</h3>

                    {/* Telemetry info */}
                    {activeTab === "Executive" && (
                      <div className="grid grid-cols-2 gap-4 mt-4 text-xs font-mono">
                        <div>
                          <span className="text-slate-400 block uppercase text-[9px]">BUDGET LIMIT:</span>
                          <span className="text-white font-bold">${item.budget.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[9px]">RISK FACTOR:</span>
                          <span className={`font-bold ${item.risk_score > 50 ? "text-rose-400" : "text-accent"}`}>
                            {item.risk_score}%
                          </span>
                        </div>
                      </div>
                    )}

                    {activeTab === "Product" && (
                      <div className="mt-4 space-y-2">
                        <span className="text-slate-400 font-mono text-[9px] uppercase block">DEPENDENCIES:</span>
                        <div className="flex flex-wrap gap-1">
                          {depsList.length === 0 ? (
                            <span className="text-xs text-slate-500 font-mono">None mapped</span>
                          ) : (
                            depsList.map((d: string) => (
                              <span key={d} className="px-1.5 py-0.5 bg-white/5 border border-white/10 text-[9px] font-mono text-slate-300 rounded">
                                {d}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {activeTab === "Delivery" && (
                      <div className="grid grid-cols-2 gap-4 mt-4 text-xs font-mono">
                        <div>
                          <span className="text-slate-400 block uppercase text-[9px]">SUNK COST:</span>
                          <span className="text-slate-300 font-bold">${item.cost.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block uppercase text-[9px]">ROI EFFICIENCY:</span>
                          <span className="text-accent font-bold">{(100 - item.risk_score).toFixed(1)}%</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5 mt-4">
                    <div className="flex justify-between text-xs font-mono text-slate-400">
                      <span>COMPLETION STATUS</span>
                      <span className="text-white font-bold">{item.progress}%</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1.5">
                      <div 
                        className="bg-gradient-to-r from-primary to-secondary h-1.5 rounded-full" 
                        style={{ width: `${item.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Creator form (4 Cols) */}
        <div className="lg:col-span-4">
          <div className="glass-card p-6 rounded-xl border border-white/5 sticky top-24">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-secondary" />
              Register Initiative
            </h3>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">INITIATIVE NAME</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. NextGen Telemetry Node"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">TYPE</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                >
                  <option value="Portfolio">Portfolio</option>
                  <option value="Program">Program</option>
                  <option value="Project">Project</option>
                  <option value="Strategic Initiative">Strategic Initiative</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">ESTIMATED BUDGET ($)</label>
                <input
                  type="number"
                  required
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">RISK THRESHOLD (0-100%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={risk}
                  onChange={(e) => setRisk(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">DEPENDENCIES (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={dependencies}
                  onChange={(e) => setDependencies(e.target.value)}
                  placeholder="e.g. Identity Node, API Gateway"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all disabled:opacity-50"
              >
                {creating ? (
                  <span className="flex items-center justify-center gap-1.5">
                    <Loader2 className="h-3 w-3 animate-spin text-black" />
                    CREATING...
                  </span>
                ) : (
                  "REGISTER INITIATIVE"
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
