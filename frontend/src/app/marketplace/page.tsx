"use client";

import React, { useState, useEffect } from "react";
import { 
  Store, 
  Cpu, 
  Percent, 
  CheckCircle, 
  HelpCircle,
  Loader2,
  RefreshCw,
  Zap,
  Building,
  UserPlus
} from "lucide-react";

interface Template {
  id: number;
  name: string;
  description: string;
  roles_mix: string; // JSON string
  cost_ratio: number;
}

export default function AgentMarketplace() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [deployingId, setDeployingId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState("");

  const fetchTemplates = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/marketplace/templates");
      if (res.ok) {
        setTemplates(await res.json());
      }
    } catch (err) {
      console.log("Failed to fetch templates", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleDeploy = async (id: number) => {
    setDeployingId(id);
    setSuccessMsg("");
    try {
      const res = await fetch(`http://localhost:8000/api/marketplace/deploy/${id}`, {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json();
        setSuccessMsg(data.detail);
        // Clear message after delay
        setTimeout(() => setSuccessMsg(""), 6000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeployingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING WORKFORCE MARKETPLACE...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Agent Marketplace
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Deploy pre-configured AI workforce templates to instantly configure departmental autonomy ratios.
          </p>
        </div>
      </div>

      {/* Deploy Success Message Banner */}
      {successMsg && (
        <div className="p-4 bg-accent/15 border border-accent/30 text-accent rounded-xl flex items-center gap-3 font-mono text-xs animate-bounce">
          <CheckCircle className="h-5 w-5 text-accent shrink-0" />
          <span>{successMsg} Navigate to Workforce OS to verify updated roles settings.</span>
        </div>
      )}

      {/* Marketplace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {templates.map((tpl) => {
          const mix = JSON.parse(tpl.roles_mix);
          return (
            <div key={tpl.id} className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between h-[360px] relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-32 w-32 bg-secondary/2 rounded-full blur-2xl group-hover:bg-secondary/5 transition-all"></div>
              
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-secondary/15 text-secondary rounded-lg border border-secondary/20">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white leading-tight">{tpl.name}</h4>
                      <span className="text-[10px] text-slate-500 font-mono">TEMPLATE_v4.0</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 font-sans mt-4 leading-relaxed">{tpl.description}</p>

                {/* Role mix summary matrix */}
                <div className="mt-4 space-y-1 bg-black/30 p-3 rounded-lg border border-white/5 text-[10px] font-mono">
                  <span className="text-[8px] text-slate-500 block uppercase mb-1">Roles allocation mix</span>
                  <div className="grid grid-cols-2 gap-2 text-slate-400">
                    {Object.entries(mix).map(([role, mode]) => (
                      <div key={role} className="flex justify-between border-b border-white/5 pb-0.5 last:border-0">
                        <span>{role}:</span>
                        <span className={`font-bold ${mode === 'AI' ? 'text-accent' : mode === 'Hybrid' ? 'text-secondary' : 'text-slate-400'}`}>
                          {String(mode).toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex justify-between items-center text-xs font-mono border-t border-white/5 pt-3">
                  <span className="text-slate-400">ROI COST RATIO</span>
                  <span className="text-accent font-bold">-{Math.round((1 - tpl.cost_ratio) * 100)}% Cost savings</span>
                </div>

                <button
                  disabled={deployingId !== null}
                  onClick={() => handleDeploy(tpl.id)}
                  className="w-full py-2 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  {deployingId === tpl.id ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-black" />
                      DEPLOYING WORKFORCE...
                    </>
                  ) : (
                    <>
                      <Zap className="h-3.5 w-3.5 text-black fill-black" />
                      DEPLOY TEMPLATE
                    </>
                  )}
                </button>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
