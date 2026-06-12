"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw, 
  ShieldAlert, 
  Trash2, 
  HelpCircle,
  FileText,
  Plus
} from "lucide-react";

interface Violation {
  id: number;
  rule_name: string;
  category: string;
  severity: string;
  status: string;
  details: string;
  created_at: string;
}

export default function GovernanceCenter() {
  const [violations, setViolations] = useState<Violation[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);

  const fetchViolations = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/governance/violations");
      if (res.ok) {
        setViolations(await res.json());
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchViolations();
  }, []);

  const triggerMockViolation = async () => {
    setTriggering(true);
    try {
      const res = await fetch("http://localhost:8000/api/governance/violations", {
        method: "POST"
      });
      if (res.ok) {
        const newViol = await res.json();
        setViolations(prev => [newViol, ...prev]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTriggering(false);
    }
  };

  const resolveViolation = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:8000/api/governance/violations/${id}/resolve`, {
        method: "PUT"
      });
      if (res.ok) {
        const updated = await res.json();
        setViolations(prev => prev.map(v => v.id === id ? updated : v));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING GOVERNANCE REGISTRY...</p>
      </div>
    );
  }

  const getSeverityColor = (sev: string) => {
    switch (sev.toLowerCase()) {
      case "critical": return "text-rose-400 border-rose-500/30 bg-rose-500/5 animate-pulse";
      case "warning": return "text-amber-400 border-amber-500/30 bg-amber-500/5";
      default: return "text-slate-400 border-white/5 bg-white/5";
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Governance & Compliance Center
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time compliance checks, policy enforcement matrices, and cryptographically logged audit trails.
          </p>
        </div>

        <button
          onClick={triggerMockViolation}
          disabled={triggering}
          className="flex items-center gap-2 py-2 px-5 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5 text-black stroke-[3px]" />
          TRIGGER COMPLIANCE VULNERABILITY
        </button>
      </div>

      {/* Main compliance metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance Score */}
        <div className="glass-card p-6 rounded-xl border border-white/5 space-y-2">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Compliance Policy Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {violations.filter(v => v.status === "Open").length > 0 ? "88.2%" : "100%"}
            </span>
            <span className={`text-xs font-semibold ${violations.filter(v => v.status === "Open").length > 0 ? "text-amber-400" : "text-accent"}`}>
              {violations.filter(v => v.status === "Open").length > 0 ? "Action Required" : "Compliant"}
            </span>
          </div>
          <p className="text-[10px] text-slate-500 font-sans">Active compliance gates validated</p>
        </div>

        {/* Audit status */}
        <div className="glass-card p-6 rounded-xl border border-white/5 space-y-2">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Active Risk Mitigation</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {violations.filter(v => v.status === "Mitigated").length} / {violations.length}
            </span>
            <span className="text-xs text-secondary font-medium font-mono">MITIGATED</span>
          </div>
          <p className="text-[10px] text-slate-500 font-sans">Policy overrides reviewed by Governance Officer</p>
        </div>

        {/* Verification gates */}
        <div className="glass-card p-6 rounded-xl border border-white/5 space-y-2">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Audit Ledger Signature</span>
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-mono text-white truncate max-w-xs block">SHA-256: 0x82b7...d28e</span>
          </div>
          <p className="text-[10px] text-slate-500 font-sans">Audit logs written to local database</p>
        </div>
      </div>

      {/* Main violations feed */}
      <div className="glass-card p-6 rounded-xl border border-white/5">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-rose-400" />
          Active Policy Violations Feed
        </h3>

        <div className="space-y-4">
          {violations.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-mono text-xs">
              No active policy violations detected. Security gates clear.
            </div>
          ) : (
            violations.map((viol) => (
              <div 
                key={viol.id}
                className={`p-5 rounded-lg border flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all ${getSeverityColor(viol.severity)}`}
              >
                <div className="space-y-1.5 lg:w-2/3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-1.5 py-0.5 bg-black/40 border border-white/10 text-[8px] font-mono rounded font-bold uppercase">
                      {viol.category}
                    </span>
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-300">
                      Severity: {viol.severity}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white leading-tight">{viol.rule_name}</h4>
                  <p className="text-xs text-slate-400 font-sans leading-relaxed">{viol.details}</p>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs shrink-0 justify-end">
                  {viol.status === "Open" ? (
                    <button
                      onClick={() => resolveViolation(viol.id)}
                      className="flex items-center gap-1.5 py-1.5 px-4 bg-accent hover:bg-accent/90 text-black font-extrabold rounded-lg shadow-md cursor-pointer transition-all"
                    >
                      <CheckCircle className="h-3.5 w-3.5 stroke-[3px]" /> MITIGATE RISK
                    </button>
                  ) : (
                    <span className="text-[10px] text-accent font-bold tracking-wider flex items-center gap-1.5 px-3 py-1.5 bg-accent/5 border border-accent/10 rounded-lg">
                      <CheckCircle className="h-3.5 w-3.5" /> RESOLVED
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
