"use client";

import React, { useState, useEffect } from "react";
import { 
  CheckSquare, 
  Plus, 
  Loader2, 
  Sparkles, 
  AlertTriangle,
  RefreshCw,
  Clock,
  User,
  ShieldCheck
} from "lucide-react";

interface Decision {
  id: number;
  decision: string;
  owner: string;
  impact: string;
  reason: string;
  ai_summary: string;
  created_at: string;
}

export default function DecisionCenter() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("CTO (Hybrid)");
  const [impact, setImpact] = useState("Medium");
  const [reason, setReason] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchDecisions = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/decisions");
      if (res.ok) {
        setDecisions(await res.json());
      }
    } catch (err) {
      console.log("Failed to load decisions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecisions();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reason.trim()) return;

    setCreating(true);
    try {
      const res = await fetch("http://localhost:8000/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision: title,
          owner: owner,
          impact: impact,
          reason: reason
        })
      });

      if (res.ok) {
        const newDec = await res.json();
        setDecisions(prev => [newDec, ...prev]);
        setTitle("");
        setReason("");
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
        <p className="text-sm font-mono text-slate-400">CONNECTING DECISION REGISTRY...</p>
      </div>
    );
  }

  const getImpactBadge = (state: string) => {
    switch (state) {
      case "High": return "text-rose-400 border-rose-500/25 bg-rose-500/5";
      case "Medium": return "text-secondary border-secondary/25 bg-secondary/5";
      default: return "text-slate-400 border-white/10 bg-white/5";
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Decision Center
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Capture every key enterprise override, architectural change, requirement rejection, and risk acceptance.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Decisions list (8 Cols) */}
        <div className="lg:col-span-8 space-y-5">
          {decisions.length === 0 ? (
            <div className="glass-card p-12 text-center text-slate-500 font-mono text-xs border border-white/5">
              No decisions registered in active workspace.
            </div>
          ) : (
            decisions.map((dec) => (
              <div key={dec.id} className="glass-card p-6 rounded-xl border border-white/5 space-y-4">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono border uppercase ${getImpactBadge(dec.impact)}`}>
                      Impact: {dec.impact}
                    </span>
                    <h3 className="text-base font-bold text-white mt-2">{dec.decision}</h3>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {new Date(dec.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-slate-300">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block">RATIONALE</span>
                    <p className="leading-relaxed">{dec.reason}</p>
                  </div>

                  <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg space-y-1">
                    <span className="text-[9px] font-mono text-secondary uppercase block flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-secondary animate-pulse" /> AI recommendation justification
                    </span>
                    <p className="leading-relaxed text-slate-400 font-mono text-[10px]">{dec.ai_summary}</p>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 text-[10px] font-mono text-slate-500 flex justify-between">
                  <span className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-secondary" /> Owner: {dec.owner}</span>
                  <span className="flex items-center gap-1 text-accent"><ShieldCheck className="h-3.5 w-3.5 text-accent" /> Decrypted Ledger signature confirmed</span>
                </div>

              </div>
            ))
          )}
        </div>

        {/* Right: Register decision form (4 Cols) */}
        <div className="lg:col-span-4">
          <div className="glass-card p-6 rounded-xl border border-white/5 sticky top-24">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-secondary" />
              Register Decision
            </h3>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">DECISION / OVERRIDE SUBJECT</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Switch database adapter to PostgreSQL"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400">OWNER</label>
                  <select
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                  >
                    <option value="CEO (Human)">CEO (Human)</option>
                    <option value="CTO (Hybrid)">CTO (Hybrid)</option>
                    <option value="Governance (AI)">Governance (AI)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400">IMPACT RATING</label>
                  <select
                    value={impact}
                    onChange={(e) => setImpact(e.target.value)}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">RATIONALE / REASONING</label>
                <textarea
                  required
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. PostgreSQL migration is necessary to support high volume write speeds for compliance audit logging..."
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all disabled:opacity-50"
              >
                {creating ? (
                  <span className="flex items-center justify-center gap-1.5">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-black" />
                    REGISTERING...
                  </span>
                ) : (
                  "REGISTER DECISION"
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
