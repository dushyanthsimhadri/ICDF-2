"use client";

import React, { useState, useEffect } from "react";
import { 
  GitPullRequest, 
  CheckCircle, 
  AlertTriangle, 
  RotateCcw, 
  Play, 
  Loader2,
  RefreshCw,
  Clock,
  ShieldCheck
} from "lucide-react";

interface ReleasePipeline {
  id: number;
  name: string;
  version: string;
  status: string;
  readiness_score: number;
  quality_gate: string;
  compliance_gate: string;
  risk_gate: string;
  rollback_status: string;
}

export default function ReleaseCommandCenter() {
  const [pipelines, setPipelines] = useState<ReleasePipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);

  const fetchPipelines = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/releases");
      if (res.ok) {
        setPipelines(await res.json());
      }
    } catch (err) {
      console.log("Failed to load releases", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipelines();
  }, []);

  const triggerRollback = async (id: number) => {
    setActingId(id);
    try {
      const res = await fetch(`http://localhost:8000/api/releases/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "Rollback",
          rollback_status: "Active",
          readiness_score: 30,
          quality_gate: "Failed"
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setPipelines(prev => prev.map(p => p.id === id ? updated : p));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActingId(null);
    }
  };

  const overrideGate = async (id: number, gateField: string, state: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/releases/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          [gateField]: state
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setPipelines(prev => prev.map(p => p.id === id ? updated : p));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING RELEASE ORCHESTRATOR...</p>
      </div>
    );
  }

  const getGateBadge = (state: string) => {
    switch(state) {
      case "Passed": return "text-accent bg-accent/10 border-accent/20";
      case "Warning": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      default: return "text-rose-400 bg-rose-500/10 border-rose-500/20";
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Release Command Center
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Track active deployment configurations, rollback parameters, and automated compliance quality gates.
          </p>
        </div>
      </div>

      {/* Grid of Release Pipelines */}
      <div className="space-y-6">
        {pipelines.map((pipe) => (
          <div 
            key={pipe.id} 
            className={`glass-card p-6 rounded-xl border flex flex-col lg:flex-row justify-between gap-6 transition-all ${
              pipe.status === "Rollback" ? "border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.05)]" : "border-white/5"
            }`}
          >
            {/* Column 1: Info */}
            <div className="space-y-3 lg:w-1/3">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 bg-white/5 border border-white/10 text-[9px] font-mono text-slate-400 rounded">
                  {pipe.version}
                </span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-mono border uppercase ${
                  pipe.status === "Deploying" ? "text-secondary border-secondary/20 bg-secondary/5 animate-pulse" :
                  pipe.status === "Ready" ? "text-accent border-accent/20 bg-accent/5" :
                  "text-rose-400 border-rose-500/20 bg-rose-500/5"
                }`}>
                  {pipe.status}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white leading-tight">{pipe.name}</h3>
              <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> UPDATED 1 MIN AGO
              </p>
            </div>

            {/* Column 2: Readiness Score Progress bar */}
            <div className="lg:w-1/4 flex flex-col justify-center space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">READINESS telemetry</span>
                <span className="text-white font-bold">{pipe.readiness_score}%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-1.5">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    pipe.readiness_score > 80 ? "bg-accent" : pipe.readiness_score > 50 ? "bg-amber-400" : "bg-rose-500"
                  }`} 
                  style={{ width: `${pipe.readiness_score}%` }}
                ></div>
              </div>
            </div>

            {/* Column 3: Quality Gates */}
            <div className="flex items-center gap-4 text-[10px] font-mono">
              <div className="space-y-1.5">
                <span className="text-slate-500 uppercase block">Quality Gate</span>
                <select
                  value={pipe.quality_gate}
                  onChange={(e) => overrideGate(pipe.id, "quality_gate", e.target.value)}
                  className={`px-2 py-1 rounded border text-[10px] font-mono bg-black focus:outline-none cursor-pointer ${getGateBadge(pipe.quality_gate)}`}
                >
                  <option value="Passed">Passed</option>
                  <option value="Warning">Warning</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-slate-500 uppercase block">Compliance Gate</span>
                <select
                  value={pipe.compliance_gate}
                  onChange={(e) => overrideGate(pipe.id, "compliance_gate", e.target.value)}
                  className={`px-2 py-1 rounded border text-[10px] font-mono bg-black focus:outline-none cursor-pointer ${getGateBadge(pipe.compliance_gate)}`}
                >
                  <option value="Passed">Passed</option>
                  <option value="Warning">Warning</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-slate-500 uppercase block">Risk Gate</span>
                <select
                  value={pipe.risk_gate}
                  onChange={(e) => overrideGate(pipe.id, "risk_gate", e.target.value)}
                  className={`px-2 py-1 rounded border text-[10px] font-mono bg-black focus:outline-none cursor-pointer ${getGateBadge(pipe.risk_gate)}`}
                >
                  <option value="Passed">Passed</option>
                  <option value="Warning">Warning</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
            </div>

            {/* Column 4: Control Actions */}
            <div className="flex items-center justify-end gap-2 lg:w-1/6 font-mono text-xs">
              {pipe.status !== "Rollback" && (
                <button
                  disabled={actingId === pipe.id}
                  onClick={() => triggerRollback(pipe.id)}
                  className="flex items-center gap-1.5 py-2 px-4 bg-white/5 border border-rose-500/20 hover:bg-rose-500/10 text-rose-400 font-semibold rounded-lg cursor-pointer transition-all disabled:opacity-50"
                >
                  {actingId === pipe.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" />
                  )}
                  ROLLBACK
                </button>
              )}

              {pipe.status === "Rollback" && (
                <span className="text-[10px] text-rose-400 font-bold tracking-wider flex items-center gap-1.5 px-3 py-2 bg-rose-500/5 border border-rose-500/10 rounded-lg">
                  <AlertTriangle className="h-3.5 w-3.5" /> ROLLBACK ACTIVE
                </span>
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
