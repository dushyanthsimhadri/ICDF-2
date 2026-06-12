"use client";

import React, { useState, useEffect } from "react";
import { 
  Bot, 
  Cpu, 
  Settings, 
  DollarSign, 
  Activity, 
  Percent, 
  CheckCircle,
  RefreshCw,
  Plus,
  Loader2,
  FolderPlus,
  ShieldCheck,
  UserPlus,
  BookOpen,
  BrainCircuit
} from "lucide-react";

interface Agent {
  id: number;
  agent_role: string;
  status: string;
  assigned_work: string;
  completion_rate: number;
  approval_rate: number;
  success_rate: number;
  cost_savings: number;
}

interface CustomAgent {
  id: number;
  name: string;
  designation: string;
  department: string;
  skills: string;
  tools: string;
  memory: string;
  knowledge_base: string;
  approval_workflow: string;
  autonomy_pct: number;
  execution_limits: string;
  model_selection: string;
}

export default function AIAgentCenter() {
  const [activeTab, setActiveTab] = useState("Workforce");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [customAgents, setCustomAgents] = useState<CustomAgent[]>([]);
  const [loading, setLoading] = useState(true);

  // Agent Builder fields
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [skills, setSkills] = useState("");
  const [tools, setTools] = useState("");
  const [memory, setMemory] = useState("Short-term Window");
  const [kb, setKb] = useState("");
  const [workflow, setWorkflow] = useState("Manager Review");
  const [autonomy, setAutonomy] = useState(50);
  const [limit, setLimit] = useState("$100/day");
  const [model, setModel] = useState("qwen3:8b");
  const [creating, setCreating] = useState(false);

  const fetchAgentsAndCustom = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/system/agents");
      const custRes = await fetch("http://localhost:8000/api/custom-agents");
      if (res.ok) setAgents(await res.json());
      if (custRes.ok) setCustomAgents(await custRes.json());
    } catch (err) {
      console.log("Failed to fetch agents data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentsAndCustom();
  }, []);

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !designation.trim()) return;

    setCreating(true);
    try {
      const res = await fetch("http://localhost:8000/api/custom-agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          designation: designation,
          department: department,
          skills: skills,
          tools: tools,
          memory: memory,
          knowledge_base: kb,
          approval_workflow: workflow,
          autonomy_pct: autonomy,
          execution_limits: limit,
          model_selection: model
        })
      });

      if (res.ok) {
        const newAgent = await res.json();
        setCustomAgents(prev => [...prev, newAgent]);
        setName("");
        setDesignation("");
        setSkills("");
        setTools("");
        setKb("");
        setActiveTab("Workforce");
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
        <p className="text-sm font-mono text-slate-400">CONNECTING DIGITAL EMPLOYEE DIRECTORY...</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "idle": return "text-slate-400 bg-slate-500/10 border-slate-500/20";
      case "generating code": return "text-secondary bg-secondary/10 border-secondary/20 animate-pulse";
      case "testing": return "text-accent bg-accent/10 border-accent/20 animate-pulse";
      case "deploying": return "text-amber-400 bg-amber-500/10 border-amber-500/20 animate-pulse";
      default: return "text-primary bg-primary/10 border-primary/20";
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Digital Employees
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Monitor learning metrics, performance indicators, and active assignments of your digital employee workforce.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-[#060c18] border border-white/5 p-1 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setActiveTab("Workforce")}
            className={`py-1.5 px-4 rounded-md tracking-wide transition-all cursor-pointer ${
              activeTab === "Workforce" ? "bg-secondary text-black font-extrabold" : "text-slate-400 hover:text-white"
            }`}
          >
            ACTIVE EMPLOYEES
          </button>
          <button
            onClick={() => setActiveTab("Builder")}
            className={`py-1.5 px-4 rounded-md tracking-wide transition-all cursor-pointer ${
              activeTab === "Builder" ? "bg-secondary text-black font-extrabold" : "text-slate-400 hover:text-white"
            }`}
          >
            PROVISION NEW EMPLOYEE
          </button>
        </div>
      </div>

      {activeTab === "Workforce" ? (
        <div className="space-y-8">
          {/* Core Agents Grid */}
          <div>
            <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest mb-4">Core Employees ({agents.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {agents.map((agent) => {
                // Mock custom v4.0 metrics
                const learningScore = 92 + (agent.id % 7);
                const memoryType = agent.id % 2 === 0 ? "Long-term Vector (Qdrant)" : "Short-term Window";
                return (
                  <div key={agent.id} className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between h-[360px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-32 w-32 bg-secondary/2 rounded-full blur-2xl group-hover:bg-secondary/5 transition-all"></div>
                    
                    <div>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-secondary/15 text-secondary rounded-lg border border-secondary/20">
                            <Bot className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="text-base font-bold text-white leading-tight">{agent.agent_role}</h4>
                            <span className="text-[10px] text-slate-500 font-mono">DIGITAL_EMPLOYEE</span>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono border uppercase ${getStatusColor(agent.status)}`}>
                          {agent.status}
                        </span>
                      </div>

                      <div className="mt-4 space-y-2 text-xs font-sans">
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400 flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> LEARNING SCORE</span>
                          <span className="text-white font-bold">{learningScore}%</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400 flex items-center gap-1"><BrainCircuit className="h-3.5 w-3.5" /> CONTEXT MEMORY</span>
                          <span className="text-white font-semibold font-mono text-[10px] truncate max-w-[140px]">{memoryType}</span>
                        </div>
                      </div>

                      <div className="mt-4 p-3 bg-black/35 border border-white/5 rounded-lg">
                        <span className="text-[9px] font-mono text-slate-400 uppercase block">Active Mission Assignment</span>
                        <p className="text-xs text-white font-semibold mt-1 truncate">{agent.assigned_work}</p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="grid grid-cols-3 gap-1.5 border-t border-white/5 pt-3 text-center font-mono text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-bold">COMPLETION</span>
                          <span className="text-xs font-bold text-white block mt-0.5">{agent.completion_rate}%</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-bold">APPROVAL</span>
                          <span className="text-xs font-bold text-secondary block mt-0.5">{agent.approval_rate}%</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-bold">SUCCESS</span>
                          <span className="text-xs font-bold text-accent block mt-0.5">{agent.success_rate}%</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs font-mono border-t border-white/5 pt-2">
                        <span className="text-slate-400 flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> ECONOMIC SAVINGS</span>
                        <span className="text-accent font-bold">${agent.cost_savings.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Agents Grid */}
          {customAgents.length > 0 && (
            <div>
              <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest mb-4">Custom Employees ({customAgents.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {customAgents.map((agent) => (
                  <div key={agent.id} className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between h-[360px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-32 w-32 bg-primary/2 rounded-full blur-2xl group-hover:bg-primary/5 transition-all"></div>
                    
                    <div>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-primary/10 text-primary rounded-lg border border-primary/20">
                            <Cpu className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="text-base font-bold text-white leading-tight">{agent.name}</h4>
                            <span className="text-[10px] text-slate-400 font-mono">{agent.designation}</span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono border border-accent/20 bg-accent/5 text-accent uppercase">
                          ACTIVE
                        </span>
                      </div>

                      <div className="mt-4 space-y-2 text-xs font-sans">
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400 flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> LEARNING SCORE</span>
                          <span className="text-white font-bold">94%</span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-1">
                          <span className="text-slate-400 flex items-center gap-1"><BrainCircuit className="h-3.5 w-3.5" /> CONTEXT MEMORY</span>
                          <span className="text-white font-semibold font-mono text-[10px] truncate max-w-[140px]">{agent.memory}</span>
                        </div>
                      </div>

                      <div className="mt-4 p-3 bg-black/35 border border-white/5 rounded-lg text-xs">
                        <span className="text-[9px] font-mono text-slate-400 uppercase block">SKILLS</span>
                        <p className="text-slate-300 font-semibold mt-1 truncate">{agent.skills}</p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="grid grid-cols-3 gap-1.5 border-t border-white/5 pt-3 text-center font-mono text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-bold">AUTONOMY</span>
                          <span className="text-xs font-bold text-white block mt-0.5">{agent.autonomy_pct}%</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-bold">MODEL</span>
                          <span className="text-xs font-bold text-secondary block mt-0.5 truncate">{agent.model_selection}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase block font-bold">LIMITS</span>
                          <span className="text-xs font-bold text-accent block mt-0.5">{agent.execution_limits}</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs font-mono border-t border-white/5 pt-2">
                        <span className="text-slate-400">DEPARTMENT</span>
                        <span className="text-white font-bold">{agent.department}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Agent Builder Form (Tab 2) */
        <div className="max-w-3xl mx-auto glass-card p-8 rounded-xl border border-white/5 relative">
          <div className="absolute top-0 right-0 h-48 w-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 border-b border-white/5 pb-3">
            <FolderPlus className="h-6 w-6 text-secondary" />
            Provision Custom Enterprise Digital Employee
          </h3>

          <form onSubmit={handleCreateAgent} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">EMPLOYEE NAME</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. AI Security Auditor"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">DESIGNATION</label>
                <input
                  type="text"
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. Security Specialist"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">DEPARTMENT</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                >
                  <option value="Product">Product operations</option>
                  <option value="Engineering">Engineering</option>
                  <option value="QA">Quality assurance</option>
                  <option value="DevOps">DevOps & Infra</option>
                  <option value="Compliance">Compliance & Governance</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">MODEL ENGINE</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                >
                  <option value="qwen3:8b">Qwen (Ollama)</option>
                  <option value="llama3">Llama (Ollama)</option>
                  <option value="deepseek-coder">DeepSeek-Coder</option>
                  <option value="gpt-4o">GPT-4o (Cloud API)</option>
                  <option value="claude-3-5">Claude 3.5 Sonnet</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">LIMIT BUDGETS</label>
                <input
                  type="text"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">EMPLOYEE SKILLS (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. vulnerability scanning, audit reports generation"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">TOOLS SUPPORTED (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={tools}
                  onChange={(e) => setTools(e.target.value)}
                  placeholder="e.g. SonarQube CLI, Docker API"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">COGNITIVE MEMORY</label>
                <select
                  value={memory}
                  onChange={(e) => setMemory(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                >
                  <option value="Short-term Window">Short-term Window</option>
                  <option value="Long-term Vector">Long-term Vector (Qdrant)</option>
                  <option value="Buffer Memory">Buffer Memory</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">KNOWLEDGE BASE INDEX</label>
                <input
                  type="text"
                  value={kb}
                  onChange={(e) => setKb(e.target.value)}
                  placeholder="e.g. kb-soc2-policies"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">AUTONOMY LIMIT (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={autonomy}
                  onChange={(e) => setAutonomy(parseInt(e.target.value))}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-3 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all flex items-center justify-center gap-1.5"
            >
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-black" />
                  BUILDING AGENT CONFIGURATION...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 text-black stroke-[3px]" />
                  PROVISION DIGITAL EMPLOYEE
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
