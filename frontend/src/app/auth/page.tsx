"use client";

import React, { useState } from "react";
import { ShieldCheck, Mail, ArrowRight, Sparkles, LogIn, Users, Bot, Sliders } from "lucide-react";

interface Profile {
  name: string;
  designation: string;
  department: string;
  role: string;
  role_route: string;
  mode: string;
  autonomy_pct: number;
  approval_required: boolean;
  ai_model: string;
}

const PRESETS: Profile[] = [
  { name: "Tony Stark", designation: "CEO", department: "Executive Board", role: "CEO", role_route: "ceo", mode: "Human", autonomy_pct: 0, approval_required: false, ai_model: "None" },
  { name: "Bruce Banner", designation: "Product Manager", department: "Product", role: "Product Manager", role_route: "product-manager", mode: "Hybrid", autonomy_pct: 70, approval_required: true, ai_model: "llama3" },
  { name: "Natasha Romanoff", designation: "Business Analyst", department: "Analytics", role: "Business Analyst", role_route: "business-analyst", mode: "AI", autonomy_pct: 90, approval_required: true, ai_model: "qwen3:8b" },
  { name: "Steve Rogers", designation: "Product Owner", department: "Product Management", role: "Product Owner", role_route: "product-owner", mode: "Human", autonomy_pct: 0, approval_required: false, ai_model: "None" },
  { name: "Wanda Maximoff", designation: "Dev Lead", department: "Engineering", role: "Dev Lead", role_route: "dev-lead", mode: "Hybrid", autonomy_pct: 50, approval_required: true, ai_model: "llama3" },
  { name: "Peter Parker", designation: "Developer", department: "Engineering", role: "Developer", role_route: "developer", mode: "Human", autonomy_pct: 10, approval_required: false, ai_model: "None" },
  { name: "Carol Danvers", designation: "QA", department: "QA", role: "QA", role_route: "qa", mode: "AI", autonomy_pct: 100, approval_required: false, ai_model: "llama3" },
  { name: "Thor Odinson", designation: "DevOps", department: "Operations", role: "DevOps", role_route: "devops", mode: "Hybrid", autonomy_pct: 80, approval_required: true, ai_model: "qwen3:8b" },
  { name: "Stephen Strange", designation: "Architect", department: "Architecture", role: "Architect", role_route: "architect", mode: "Hybrid", autonomy_pct: 60, approval_required: true, ai_model: "qwen3:8b" },
  { name: "Nick Fury", designation: "Governance Officer", department: "Compliance", role: "Governance", role_route: "governance", mode: "AI", autonomy_pct: 95, approval_required: true, ai_model: "qwen3:8b" },
  { name: "Vision", designation: "System Admin", department: "IT", role: "Admin", role_route: "admin", mode: "Human", autonomy_pct: 0, approval_required: false, ai_model: "None" },
];

export default function SaaSAuthGate() {
  const [tenant, setTenant] = useState("stark");
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customMode, setCustomMode] = useState(false);
  
  // Custom Profile States
  const [customName, setCustomName] = useState("");
  const [customRole, setCustomRole] = useState("Product Manager");
  const [customDept, setCustomDept] = useState("Product Management");
  const [customExecMode, setCustomExecMode] = useState("Hybrid");
  const [customAutonomy, setCustomAutonomy] = useState(50);
  const [customApproval, setCustomApproval] = useState(true);
  const [customModel, setCustomModel] = useState("qwen3:8b");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    let activeProfile: Profile;

    if (customMode) {
      const route = customRole.toLowerCase().replace(/\s+/g, "-");
      activeProfile = {
        name: customName || "External Officer",
        designation: customRole,
        department: customDept,
        role: customRole,
        role_route: route,
        mode: customExecMode,
        autonomy_pct: customExecMode === "Human" ? 0 : customAutonomy,
        approval_required: customExecMode === "Human" ? false : customApproval,
        ai_model: customExecMode === "Human" ? "None" : customModel
      };
    } else {
      activeProfile = PRESETS[selectedPresetIndex];
    }

    // Save configuration in localStorage session
    localStorage.setItem("icdf_session", JSON.stringify(activeProfile));
    localStorage.setItem("icdf_tenant", tenant);

    // Redirect to specialized workspace
    window.location.href = `/workspaces/${activeProfile.role_route}`;
  };

  return (
    <div className="min-h-screen bg-[#081122] flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden cyber-grid font-sans text-white">
      
      {/* Visual background elements */}
      <div className="absolute top-1/4 left-1/4 h-80 w-80 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-4xl glass-card border border-white/10 p-8 rounded-2xl relative z-10 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Product Intro */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="h-12 w-12 bg-gradient-to-tr from-primary to-secondary rounded-xl flex items-center justify-center font-bold text-black text-2xl shadow-[0_0_20px_rgba(0,229,255,0.4)]">
              Ω
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight leading-tight">
              ICDF 4.0
            </h2>
            <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">
              Autonomous Human-AI Workforce OS
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Login to access the Enterprise Delivery Mission Control. Roles automatically determine available modules, operational metrics, and decision boundaries.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <ShieldCheck className="h-4 w-4 text-accent animate-pulse" />
              <span>Boundary Encryption Secure</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              SECURE SSO SESSION &bull; TENANT BOUNDARY AES-256
            </div>
          </div>
        </div>

        {/* Right Side: Login Selector Card */}
        <div className="lg:col-span-7 space-y-6 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-8">
          <h3 className="text-lg font-bold text-white tracking-tight">Enterprise Authenticator</h3>
          
          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Tenant Selection */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Tenant Partition</label>
              <select
                value={tenant}
                onChange={(e) => setTenant(e.target.value)}
                className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary focus:outline-none"
              >
                <option value="acme">Acme Corp (Enterprise Tenant)</option>
                <option value="cyberdyne">Cyberdyne Systems (AI Core Labs)</option>
                <option value="stark">Stark Industries (R&D Labs)</option>
                <option value="umbrella">Umbrella Corp (Bio-Chemical Workspace)</option>
              </select>
            </div>

            {/* Toggle Mode */}
            <div className="grid grid-cols-2 gap-2 bg-[#060c18] p-1 border border-white/5 rounded-lg">
              <button
                type="button"
                onClick={() => setCustomMode(false)}
                className={`py-1.5 rounded-md text-xs font-mono transition-all ${
                  !customMode ? "bg-secondary text-black font-extrabold" : "text-slate-400"
                }`}
              >
                PRESET PROFILES
              </button>
              <button
                type="button"
                onClick={() => setCustomMode(true)}
                className={`py-1.5 rounded-md text-xs font-mono transition-all ${
                  customMode ? "bg-secondary text-black font-extrabold" : "text-slate-400"
                }`}
              >
                CUSTOM PROFILE
              </button>
            </div>

            {/* Selector Grid or Form */}
            {!customMode ? (
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Select Corporate Profile</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[180px] overflow-y-auto pr-1">
                  {PRESETS.map((p, idx) => (
                    <button
                      key={p.role}
                      type="button"
                      onClick={() => setSelectedPresetIndex(idx)}
                      className={`p-2.5 text-left rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                        selectedPresetIndex === idx
                          ? "border-secondary bg-secondary/10 text-white"
                          : "border-white/5 bg-white/[0.01] hover:bg-white/[0.03] text-slate-400"
                      }`}
                    >
                      <div className="font-bold truncate text-[11px]">{p.role}</div>
                      <div className="text-[9px] text-slate-500 truncate">{p.name}</div>
                    </button>
                  ))}
                </div>

                {/* Selected Preset Details */}
                <div className="bg-[#050c18] p-3 rounded-lg border border-white/5 text-[10px] font-mono text-slate-400 grid grid-cols-2 gap-x-4 gap-y-1">
                  <div>Name: <span className="text-white font-bold">{PRESETS[selectedPresetIndex].name}</span></div>
                  <div>Department: <span className="text-white font-bold">{PRESETS[selectedPresetIndex].department}</span></div>
                  <div>Execution: <span className={`font-bold ${
                    PRESETS[selectedPresetIndex].mode === "AI" ? "text-accent" :
                    PRESETS[selectedPresetIndex].mode === "Hybrid" ? "text-secondary" : "text-primary"
                  }`}>{PRESETS[selectedPresetIndex].mode.toUpperCase()}</span></div>
                  <div>Engine: <span className="text-white">{PRESETS[selectedPresetIndex].ai_model}</span></div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 bg-[#050c18] p-4 rounded-xl border border-white/5 max-h-[280px] overflow-y-auto">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase">Employee Name</label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Bruce Wayne"
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase">Designation / Role</label>
                    <select
                      value={customRole}
                      onChange={(e) => setCustomRole(e.target.value)}
                      className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2 text-xs font-mono focus:border-secondary focus:outline-none"
                    >
                      <option value="CEO">CEO</option>
                      <option value="Product Manager">Product Manager</option>
                      <option value="Business Analyst">Business Analyst</option>
                      <option value="Product Owner">Product Owner</option>
                      <option value="Dev Lead">Dev Lead</option>
                      <option value="Developer">Developer</option>
                      <option value="QA">QA</option>
                      <option value="DevOps">DevOps</option>
                      <option value="Architect">Architect</option>
                      <option value="Governance">Governance</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase">Department</label>
                    <input
                      type="text"
                      required
                      value={customDept}
                      onChange={(e) => setCustomDept(e.target.value)}
                      placeholder="R&D Division"
                      className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2 text-xs focus:border-secondary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase">Execution Mode</label>
                  <select
                    value={customExecMode}
                    onChange={(e) => setCustomExecMode(e.target.value)}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  >
                    <option value="Human">Human Mode</option>
                    <option value="Hybrid">Hybrid Mode</option>
                    <option value="AI">AI Mode</option>
                  </select>
                </div>

                {customExecMode !== "Human" && (
                  <div className="space-y-3 pt-2 border-t border-white/5">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-mono text-slate-400">
                        <span>AI Autonomy Limit</span>
                        <span>{customAutonomy}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={customAutonomy}
                        onChange={(e) => setCustomAutonomy(parseInt(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-secondary"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-slate-400 uppercase">Approval Gate</label>
                        <select
                          value={customApproval ? "true" : "false"}
                          onChange={(e) => setCustomApproval(e.target.value === "true")}
                          className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-1.5 text-xs font-mono focus:border-secondary"
                        >
                          <option value="true">YES (GOVERNED)</option>
                          <option value="false">NO (FULL AUTO)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-mono text-slate-400 uppercase">AI Model</label>
                        <select
                          value={customModel}
                          onChange={(e) => setCustomModel(e.target.value)}
                          className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-1.5 text-xs font-mono focus:border-secondary"
                        >
                          <option value="qwen3:8b">qwen3:8b</option>
                          <option value="llama3">llama3</option>
                          <option value="deepseek-coder">deepseek-coder</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Authenticate Submit Button */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg shadow-lg hover:shadow-secondary/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-6"
            >
              <span>CONNECT SECURE WORKSPACE</span>
              <LogIn className="h-4 w-4 text-black stroke-[3px]" />
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}
