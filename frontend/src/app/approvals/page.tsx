"use client";

import React, { useState, useEffect } from "react";
import { 
  CheckSquare, 
  Check, 
  X, 
  ShieldAlert, 
  ArrowRight, 
  Sparkles,
  Loader2,
  RefreshCw
} from "lucide-react";

interface Approval {
  id: number;
  item_id: number | null;
  item_type: string | null;
  item_title: string;
  chain_step: string;
  status: string;
  ai_summary: string;
  comments: string;
  updated_at: string;
}

export default function ApprovalWorkbench() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);

  const fetchApprovals = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/approvals");
      if (res.ok) {
        const data = await res.json();
        setApprovals(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleAction = async (id: number, status: string) => {
    setActingId(id);
    try {
      const res = await fetch(`http://localhost:8000/api/approvals/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, comments: "Approved/Overridden by Executive Override" })
      });
      if (res.ok) {
        const updated = await res.json();
        setApprovals(prev => prev.map(a => a.id === id ? updated : a));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActingId(null);
    }
  };

  const steps = ["BA", "PM", "Architect", "QA", "Executive"];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "text-accent border-accent/30 bg-accent/5";
      case "Rejected": return "text-rose-400 border-rose-500/30 bg-rose-500/5";
      case "Escalated": return "text-amber-400 border-amber-500/30 bg-amber-500/5";
      default: return "text-slate-400 border-white/5 bg-white/[0.01]";
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING APPROVAL PIPELINES...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Approval Workbench
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Govern autonomous AI generation outputs. Review, override, or escalate tasks before they join active sprints.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {approvals.length === 0 ? (
          <div className="glass-card p-12 rounded-xl text-center text-slate-500 font-mono text-xs border border-white/5">
            No active approval items in queue. Hybrid gates are clear.
          </div>
        ) : (
          approvals.map((appr) => (
            <div key={appr.id} className={`glass-card p-6 rounded-xl border flex flex-col justify-between gap-6 transition-all ${getStatusColor(appr.status)}`}>
              
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="px-1.5 py-0.5 bg-white/5 border border-white/10 text-[9px] font-mono text-slate-300 rounded uppercase">
                    {appr.item_type || "TASK"} GATEWAY
                  </span>
                  <h3 className="text-base font-bold text-white mt-1.5">{appr.item_title}</h3>
                </div>
                
                <span className="text-xs font-mono font-semibold uppercase tracking-wider">
                  STATUS: {appr.status}
                </span>
              </div>

              {/* Approval chain progress */}
              <div className="py-2.5 px-4 bg-[#050c18] border border-white/5 rounded-lg">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block mb-4">APPROVAL CHAIN PROGRESSION</span>
                
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 font-mono text-xs">
                  {steps.map((st, idx) => {
                    const isCurrent = appr.chain_step.toLowerCase() === st.toLowerCase();
                    const isPast = steps.indexOf(appr.chain_step) > idx || appr.status === "Approved";
                    return (
                      <React.Fragment key={st}>
                        <div className={`flex items-center gap-2 px-2.5 py-1.5 rounded border ${
                          isCurrent && appr.status === "Pending" ? "border-secondary text-secondary bg-secondary/5 font-semibold" :
                          isPast ? "border-accent text-accent bg-accent/5" : "border-white/5 text-slate-500"
                        }`}>
                          {isPast && <Check className="h-3.5 w-3.5 text-accent" />}
                          <span>{st}</span>
                        </div>
                        {idx < steps.length - 1 && <ArrowRight className="h-4 w-4 text-slate-600 hidden sm:inline" />}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Justification Box */}
              <div className="p-4 bg-white/[0.02] border border-white/5 rounded-lg flex gap-3 text-xs">
                <Sparkles className="h-5 w-5 text-secondary shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <span className="font-mono text-secondary font-bold block uppercase text-[10px] tracking-wider mb-1">AI Recommendation Justification</span>
                  <p className="text-slate-300 leading-relaxed font-sans">{appr.ai_summary}</p>
                </div>
              </div>

              {/* Action Buttons */}
              {appr.status === "Pending" && (
                <div className="flex gap-3 mt-2 font-mono text-xs border-t border-white/5 pt-4">
                  <button
                    disabled={actingId === appr.id}
                    onClick={() => handleAction(appr.id, "Approved")}
                    className="flex items-center gap-1.5 px-5 py-2 bg-accent text-black font-extrabold rounded-lg hover:shadow-accent/20 shadow-md cursor-pointer transition-all disabled:opacity-50"
                  >
                    {actingId === appr.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 stroke-[3px]" />}
                    APPROVE GATE
                  </button>

                  <button
                    disabled={actingId === appr.id}
                    onClick={() => handleAction(appr.id, "Rejected")}
                    className="flex items-center gap-1.5 px-5 py-2 bg-white/5 border border-white/10 hover:border-rose-500/30 hover:bg-rose-500/5 text-rose-400 font-semibold rounded-lg cursor-pointer transition-all disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" /> REJECT
                  </button>

                  <button
                    disabled={actingId === appr.id}
                    onClick={() => handleAction(appr.id, "Escalated")}
                    className="flex items-center gap-1.5 px-5 py-2 bg-white/5 border border-white/10 hover:border-amber-500/30 hover:bg-amber-500/5 text-amber-400 font-semibold rounded-lg cursor-pointer transition-all disabled:opacity-50 ml-auto"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" /> ESCALATE TO CEO
                  </button>
                </div>
              )}

            </div>
          ))
        )}
      </div>
    </div>
  );
}
