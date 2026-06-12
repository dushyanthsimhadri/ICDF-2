"use client";

import React, { useState } from "react";
import { 
  Settings, 
  Users, 
  Cpu, 
  Database, 
  ShieldCheck, 
  Building,
  Key,
  Terminal,
  Activity,
  Layers,
  ArrowRight,
  Bot
} from "lucide-react";

export default function AdminCenter() {
  const [activeTab, setActiveTab] = useState("DigitalTwin");
  const [modelServer, setModelServer] = useState("http://localhost:11434");
  const [selectedModel, setSelectedModel] = useState("qwen3:8b");

  // Mock RBAC
  const permissions = [
    { role: "CEO", read: true, write: true, deploy: true, approve: true },
    { role: "CTO", read: true, write: true, deploy: true, approve: true },
    { role: "Product Manager", read: true, write: true, deploy: false, approve: true },
    { role: "Developer", read: true, write: true, deploy: false, approve: false },
    { role: "QA Agent (AI)", read: true, write: true, deploy: true, approve: false },
    { role: "DevOps Agent (AI)", read: true, write: true, deploy: true, approve: true }
  ];

  const auditLogs = [
    { time: "16:24:15", actor: "Executive Override", action: "Tenant switch: acme -> cyberdyne", status: "SUCCESS" },
    { time: "16:24:22", actor: "AI Developer Agent", action: "Trigger deploy core-os-v4.1-beta", status: "SUCCESS" },
    { time: "16:24:30", actor: "AI QA Agent", action: "Register quality compliance failure", status: "WARNING" },
    { time: "16:24:35", actor: "Governance Officer", action: "Mitigate Developer Autonomy Overrun", status: "SUCCESS" }
  ];

  // Digital Twin Departments
  const departments = [
    {
      name: "Executive Leadership",
      roles: ["CEO (Human)", "COO (Human)", "CTO (Hybrid)"],
      status: "Active",
      load: "Minimal",
      color: "border-primary"
    },
    {
      name: "Product & Analysis",
      roles: ["Product Manager (Hybrid)", "Business Analyst (AI)", "Product Owner (Human)"],
      status: "Active",
      load: "Medium",
      color: "border-secondary"
    },
    {
      name: "Engineering & QA",
      roles: ["Architect (Hybrid)", "Developer (Human)", "QA Lead (AI)", "DevOps (Hybrid)"],
      status: "Blocked",
      load: "High",
      color: "border-rose-500/30"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Admin Settings
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Configure system settings, monitor RBAC permissions, audit ledgers, and view the Digital Twin organization model.
          </p>
        </div>

        {/* Tab options */}
        <div className="flex bg-[#060c18] border border-white/5 p-1 rounded-lg text-xs font-semibold">
          {["DigitalTwin", "RBAC", "Model Config", "Audit Logs"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-1.5 px-4 rounded-md tracking-wide transition-all cursor-pointer ${
                activeTab === tab 
                  ? "bg-secondary text-black font-extrabold" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab === "DigitalTwin" ? "DIGITAL TWIN" : tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "DigitalTwin" && (
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-xl border border-white/5">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Layers className="h-5 w-5 text-secondary animate-pulse" />
              Digital Twin of Organization (DTO)
            </h3>
            <p className="text-xs text-slate-400 mb-8 font-sans">
              Virtual real-time model representing departments, active human/digital employee mixes, and operational execution flows.
            </p>

            {/* Visual SVG Flowchart representation */}
            <div className="flex flex-col xl:flex-row justify-between items-center gap-8 relative py-4">
              {departments.map((dept, idx) => (
                <React.Fragment key={dept.name}>
                  {/* Department Box Card */}
                  <div className={`w-full max-w-sm p-6 bg-[#060c18] border rounded-xl space-y-4 shadow-lg ${dept.color}`}>
                    <div className="flex justify-between items-start border-b border-white/5 pb-2.5">
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider">{dept.name}</h4>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase ${
                        dept.status === "Active" ? "bg-accent/15 border border-accent/25 text-accent" : "bg-rose-500/15 border border-rose-500/25 text-rose-400 animate-pulse"
                      }`}>
                        {dept.status}
                      </span>
                    </div>

                    <div className="space-y-2 text-[11px] font-mono text-slate-300">
                      {dept.roles.map((r, rIdx) => (
                        <div key={rIdx} className="flex justify-between items-center">
                          <span>{r.split(" ")[0]}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] border ${
                            r.includes("(AI)") ? "border-accent/20 bg-accent/5 text-accent" :
                            r.includes("(Hybrid)") ? "border-secondary/20 bg-secondary/5 text-secondary" :
                            "border-white/5 text-slate-400"
                          }`}>
                            {r.includes("(AI)") ? "AI" : r.includes("(Hybrid)") ? "HYBRID" : "HUMAN"}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-white/5 pt-3 text-[10px] font-mono text-slate-500 flex justify-between">
                      <span>LOAD LEVEL: {dept.load}</span>
                      <span className="text-accent flex items-center gap-1"><Bot className="h-3 w-3" /> Enabled</span>
                    </div>
                  </div>
                  {idx < departments.length - 1 && (
                    <div className="hidden xl:flex h-10 w-10 bg-white/5 border border-white/10 rounded-full items-center justify-center text-slate-500">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "RBAC" && (
        <div className="glass-card p-6 rounded-xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Key className="h-5 w-5 text-secondary" />
            Role-Based Access Control (RBAC) matrix
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            Permissions are inherited dynamically. Toggling workforce mode automatically aligns agent execution parameters.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="pb-3 font-semibold">ROLE</th>
                  <th className="pb-3 font-semibold text-center">READ SPECIFICATION</th>
                  <th className="pb-3 font-semibold text-center">GENERATE WORK</th>
                  <th className="pb-3 font-semibold text-center">TRIGGER DEPLOYMENT</th>
                  <th className="pb-3 font-semibold text-center">APPROVE GATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {permissions.map((p, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.01]">
                    <td className="py-3 font-sans font-semibold text-white">{p.role}</td>
                    <td className="py-3 text-center">{p.read ? "🟢 ALLOW" : "🔴 DENY"}</td>
                    <td className="py-3 text-center">{p.write ? "🟢 ALLOW" : "🔴 DENY"}</td>
                    <td className="py-3 text-center">{p.deploy ? "🟢 ALLOW" : "🔴 DENY"}</td>
                    <td className="py-3 text-center">{p.approve ? "🟢 ALLOW" : "🔴 DENY"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "Model Config" && (
        <div className="max-w-2xl glass-card p-6 rounded-xl border border-white/5 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
            <Cpu className="h-5 w-5 text-secondary" />
            AI Model Provider Configurations
          </h3>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400">LOCAL OLLAMA SERVER URL</label>
              <input
                type="text"
                value={modelServer}
                onChange={(e) => setModelServer(e.target.value)}
                className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400">DEFAULT LLM MODEL</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
              >
                <option value="qwen3:8b">qwen3:8b (Ollama)</option>
                <option value="llama3">llama3 (Ollama)</option>
                <option value="deepseek-coder:6.7b">deepseek-coder:6.7b</option>
                <option value="mistral">mistral:7b</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Audit Logs" && (
        <div className="glass-card p-6 rounded-xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Terminal className="h-5 w-5 text-accent" />
            Security Audit Trail
          </h3>

          <div className="space-y-2 font-mono text-xs bg-black/40 p-4 rounded-lg border border-white/5 max-h-[350px] overflow-y-auto">
            {auditLogs.map((log, idx) => (
              <div key={idx} className="flex gap-4 py-1.5 border-b border-white/5 last:border-0">
                <span className="text-slate-500">[{log.time}]</span>
                <span className="text-secondary font-bold shrink-0">{log.actor}</span>
                <span className="text-slate-300 flex-1">{log.action}</span>
                <span className={`font-bold ${log.status === "SUCCESS" ? "text-accent" : "text-amber-400"}`}>{log.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
