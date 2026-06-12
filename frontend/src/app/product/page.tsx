"use client";

import React, { useState, useEffect } from "react";
import { 
  Brain, 
  FileText, 
  Trash2, 
  Clock, 
  Plus, 
  Loader2,
  AlertCircle,
  Eye,
  CheckCircle
} from "lucide-react";

interface Task {
  id: number;
  title: string;
  type: string;
  content: string;
  status: string;
  priority: string;
  assigned_role: string;
  created_at: string;
}

export default function ProductBrain() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("PRD");
  const [assignedRole, setAssignedRole] = useState("Product Manager");
  const [priority, setPriority] = useState("Medium");
  const [generating, setGenerating] = useState(false);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const fetchTasks = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/product/tasks");
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (err) {
      console.error("Failed to load backlog tasks", err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setGenerating(true);
    setLogs([
      `[System] Initializing Product Brain agent execution...`,
      `[Orchestrator] Invoking AI ${assignedRole} Agent...`,
      `[Agent] Retrieving schema parameters for '${docType}' generation.`,
      `[Agent] Processing briefing document data context...`
    ]);

    // Add staggered logs for immersive agent feel
    const logIntervals = [
      "Connecting to Ollama model...",
      "Generating section: Executive Summary & Goals",
      "Analyzing potential system constraints...",
      "Finalizing acceptance criteria rules..."
    ];

    logIntervals.forEach((logText, idx) => {
      setTimeout(() => {
        setLogs(prev => [...prev, `[Agent] ${logText}`]);
      }, (idx + 1) * 800);
    });

    try {
      const res = await fetch("http://localhost:8000/api/product/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title,
          type: docType,
          assigned_role: assignedRole,
          priority: priority,
          status: "Backlog"
        })
      });

      if (res.ok) {
        const newTask = await res.json();
        setTimeout(() => {
          setLogs(prev => [...prev, `[System] Execution completed. Task saved to database.`]);
          setTasks(prev => [newTask, ...prev]);
          setTitle("");
          setGenerating(false);
        }, 3500);
      } else {
        setGenerating(false);
      }
    } catch (err) {
      console.error("Error generating product document", err);
      setGenerating(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:8000/api/product/tasks/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setTasks(prev => prev.filter(t => t.id !== id));
        if (viewingTask?.id === id) setViewingTask(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Product Brain
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            AI-native Product Operations. Generate requirements, backlogs, user stories, and acceptance criteria.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form & Logs (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card p-6 rounded-xl border border-white/5">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Brain className="h-5 w-5 text-secondary" />
              AI Document Generation Workspace
            </h3>
            
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-400">PROJECT BRIEF / DOCUMENT SUBJECT</label>
                <textarea
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Design a secure multi-tenant auth layer supporting biometric JWT exchanges..."
                  rows={4}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-3 text-sm focus:border-secondary focus:outline-none placeholder-slate-500 font-sans"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400">DOCUMENT TYPE</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                  >
                    <option value="PRD">PRD (Product Req.)</option>
                    <option value="BRD">BRD (Business Req.)</option>
                    <option value="User Stories">User Stories / AC</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400">ASSIGNED AGENT</label>
                  <select
                    value={assignedRole}
                    onChange={(e) => setAssignedRole(e.target.value)}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                  >
                    <option value="Product Manager">AI Product Manager</option>
                    <option value="Business Analyst">AI Business Analyst</option>
                    <option value="Product Owner">AI Product Owner</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400">PRIORITY</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 text-xs font-mono focus:border-secondary"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={generating || !title.trim()}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary to-secondary hover:from-primary/95 hover:to-secondary/95 text-black font-extrabold text-sm rounded-lg shadow-lg hover:shadow-secondary/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-black" />
                    GENERATING SPECIFICATION...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-black stroke-[3px]" />
                    EXECUTE AGENT ACTION
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Interactive Agent Terminal Logs */}
          {(generating || logs.length > 0) && (
            <div className="glass-card p-6 rounded-xl border border-white/5 font-mono text-[11px] space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-secondary font-bold flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-secondary animate-pulse"></span>
                  COGNITIVE PROCESS LOGS
                </span>
                <span className="text-[10px] text-slate-500">OLLAMA ENGINE</span>
              </div>
              <div className="h-48 overflow-y-auto space-y-1 bg-black/40 p-4 rounded-lg border border-white/5">
                {logs.map((log, index) => (
                  <div key={index} className="text-slate-300">
                    <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span> {log}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Backlog List (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 rounded-xl border border-white/5 h-[620px] flex flex-col">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 border-b border-white/5 pb-3">
              <FileText className="h-5 w-5 text-accent" />
              Document Backlog
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {tasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-500 gap-2">
                  <AlertCircle className="h-8 w-8 stroke-[1.5px]" />
                  <p className="text-xs font-mono">No requirements generated yet.</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <div 
                    key={task.id} 
                    className="p-4 bg-white/[0.02] border border-white/5 hover:border-secondary/20 rounded-lg flex items-start justify-between gap-4 group transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 text-[9px] font-mono rounded ${
                          task.type === "PRD" ? "bg-secondary/15 text-secondary border border-secondary/25" :
                          task.type === "BRD" ? "bg-accent/15 text-accent border border-accent/25" :
                          "bg-primary/15 text-primary border border-primary/25"
                        }`}>
                          {task.type}
                        </span>
                        <span className={`px-1.5 py-0.5 text-[9px] font-mono rounded ${
                          task.priority === "High" ? "bg-rose-500/10 text-rose-400" :
                          "bg-slate-500/10 text-slate-400"
                        }`}>
                          {task.priority.toUpperCase()}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white group-hover:text-secondary transition-colors line-clamp-1">{task.title}</h4>
                      <p className="text-[10px] text-slate-500 font-mono">Role: {task.assigned_role}</p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => setViewingTask(task)}
                        className="p-1.5 bg-white/5 hover:bg-secondary/10 text-slate-400 hover:text-secondary rounded transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(task.id)}
                        className="p-1.5 bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Viewer Modal */}
      {viewingTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-3xl max-h-[85vh] flex flex-col border border-white/10 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#0a1428]">
              <div>
                <span className="px-1.5 py-0.5 text-[9px] font-mono bg-secondary/10 border border-secondary/20 text-secondary rounded">
                  {viewingTask.type} SPECIFICATION
                </span>
                <h3 className="text-lg font-bold text-white mt-2">{viewingTask.title}</h3>
              </div>
              <button 
                onClick={() => setViewingTask(null)}
                className="text-xs font-mono text-slate-400 hover:text-white px-3 py-1.5 bg-white/5 rounded-lg border border-white/5 transition-all"
              >
                CLOSE
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 font-mono text-xs text-slate-300 leading-relaxed bg-[#050c18]">
              <pre className="whitespace-pre-wrap font-sans">{viewingTask.content}</pre>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
