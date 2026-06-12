"use client";

import React, { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { 
  Users, Bot, Sliders, CheckSquare, Cpu, AlertTriangle, Play, Sparkles, Plus, Trash2, 
  Search, ShieldCheck, RefreshCw, Send, CheckCircle, Database, Server, Settings,
  GitBranch, Code, ShieldAlert, BarChart3, Activity, Layers, DollarSign, Cloud, Flame, ClipboardList,
  ArrowRight, BookOpen, MessageSquare, Terminal, Eye, HelpCircle, Check, HelpCircle as InfoIcon
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line
} from "recharts";

interface ProfilePreset {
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

const PRESETS: ProfilePreset[] = [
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

export default function DesignationWorkspace() {
  const { role } = useParams();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "dashboard";

  // Find preset matching role route
  const activePreset = PRESETS.find(p => p.role_route === role) || PRESETS[0];

  const [profile, setProfile] = useState<ProfilePreset>(activePreset);
  const [syncStatus, setSyncStatus] = useState("Context Synced");
  const [copilotMessages, setCopilotMessages] = useState<string[]>([]);
  const [copilotInput, setCopilotInput] = useState("");
  const [loadingCopilot, setLoadingCopilot] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("icdf_session");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.role_route === role) {
        setProfile(parsed);
        return;
      }
    }
    setProfile(activePreset);
  }, [role]);

  // Set default copilot greetings
  useEffect(() => {
    setCopilotMessages([
      `System: Hello. I am your active ${profile.designation} Copilot. How can I assist you with your deliverables today?`
    ]);
  }, [profile.designation]);

  const handleConfigChange = async (field: keyof ProfilePreset, value: any) => {
    const updated = { ...profile, [field]: value };
    setProfile(updated);
    localStorage.setItem("icdf_session", JSON.stringify(updated));

    // Put updates to database workforce role
    try {
      const rolesRes = await fetch("http://localhost:8000/api/workforce");
      if (rolesRes.ok) {
        const rolesList = await rolesRes.json();
        const matchedDbRole = rolesList.find((r: any) => r.name.toLowerCase() === profile.role.toLowerCase());
        
        if (matchedDbRole) {
          await fetch(`http://localhost:8000/api/workforce/${matchedDbRole.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: field === "mode" ? value : profile.mode,
              autonomy_pct: field === "autonomy_pct" ? value : profile.autonomy_pct,
              approval_required: field === "approval_required" ? value : profile.approval_required,
              ai_model: field === "ai_model" ? value : profile.ai_model,
            })
          });
        }
      }

      await fetch("http://localhost:8000/api/execution/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: "Story Approved",
          details: `Autonomous Mode Override committed for ${profile.role}: ${String(field)} updated to ${value}.`
        })
      });
      
      setSyncStatus("Global Registry Updated");
      setTimeout(() => setSyncStatus("Context Synced"), 3000);
      
      // Instantly reload to update layout sidebar configurations
      window.location.reload();
    } catch (err) {
      console.error("Config update sync failed", err);
    }
  };

  const executeCopilotAction = async (action: string, detail: string) => {
    setLoadingCopilot(true);
    setCopilotMessages(prev => [...prev, `Action Triggered: Executing '${action}'...`]);
    
    try {
      await fetch("http://localhost:8000/api/execution/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: "Story Approved",
          details: `AI Copilot (${profile.role}) completed task: ${action}. ${detail}`
        })
      });

      setTimeout(() => {
        setCopilotMessages(prev => [...prev, `AI Agent: Operation '${action}' complete. Outputs registered in database.`]);
        setLoadingCopilot(false);
      }, 1000);
    } catch (err) {
      setLoadingCopilot(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotInput.trim()) return;

    const userMsg = `You: ${copilotInput}`;
    setCopilotMessages(prev => [...prev, userMsg]);
    setLoadingCopilot(true);

    setTimeout(() => {
      setCopilotMessages(prev => [
        ...prev, 
        `AI Agent: Understood. Analyzing active workspace variables to assist with your query: "${copilotInput}". Let's prioritize backlog stories or build new draft PRD structures.`
      ]);
      setCopilotInput("");
      setLoadingCopilot(false);
    }, 1200);
  };

  // State-specific styles for the glow frame
  const frameStyles = 
    profile.mode === "AI" 
      ? {
          borderColor: "border-accent/30",
          shadowGlow: "shadow-[0_0_20px_rgba(0,255,178,0.06)]",
          glowText: "text-accent",
          banner: "AUTONOMOUS EXECUTION MODE ENGAGED - HUMAN REVIEWS OUTPUT",
          bgOverlay: "bg-accent/[0.01]"
        }
      : profile.mode === "Hybrid"
      ? {
          borderColor: "border-secondary/30",
          shadowGlow: "shadow-[0_0_20px_rgba(0,229,255,0.06)]",
          glowText: "text-secondary",
          banner: "HYBRID SYSTEM COLLABORATION - AI DRAFTS, HUMAN APPROVES",
          bgOverlay: "bg-secondary/[0.01]"
        }
      : {
          borderColor: "border-primary/30",
          shadowGlow: "shadow-[0_0_20px_rgba(108,99,255,0.06)]",
          glowText: "text-primary",
          banner: "HUMAN OPERATOR ENGINE - AI AGENTS IN ACTIVE ASSIST MODE",
          bgOverlay: "bg-primary/[0.01]"
        };

  return (
    <div className="space-y-6">
      
      {/* Configuration Override Bar */}
      <div className="glass-card p-4 rounded-xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold ${
            profile.mode === "AI" ? "bg-accent/10 text-accent border border-accent/20" :
            profile.mode === "Hybrid" ? "bg-secondary/10 text-secondary border border-secondary/20" :
            "bg-primary/10 text-primary border border-primary/20"
          }`}>
            {profile.mode === "Human" ? <Users className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              {profile.name} 
              <span className="text-[9px] px-1 py-0.5 bg-white/5 border border-white/10 rounded font-normal text-slate-400">
                {syncStatus}
              </span>
            </h2>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">
              {profile.designation} &bull; {profile.department}
            </p>
          </div>
        </div>

        {/* Dynamic Mode Controller Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full md:w-auto">
          <select 
            value={profile.mode}
            onChange={(e) => handleConfigChange("mode", e.target.value)}
            className="bg-[#0a1428] border border-white/10 text-white rounded p-1.5 focus:outline-none focus:border-secondary cursor-pointer"
          >
            <option value="Human">Human Mode</option>
            <option value="Hybrid">Hybrid Mode</option>
            <option value="AI">AI Mode</option>
          </select>

          <div className="flex items-center gap-2 bg-[#060c18] border border-white/5 px-2 py-1 rounded">
            <span className="text-slate-500 text-[10px]">AUTONOMY:</span>
            <input 
              type="range"
              min="0"
              max="100"
              value={profile.mode === "Human" ? 0 : profile.autonomy_pct}
              disabled={profile.mode === "Human"}
              onChange={(e) => handleConfigChange("autonomy_pct", parseInt(e.target.value))}
              className="w-16 h-1 bg-white/10 rounded accent-secondary cursor-pointer"
            />
            <span className="text-white font-bold">{profile.mode === "Human" ? 0 : profile.autonomy_pct}%</span>
          </div>

          <select 
            value={profile.mode === "Human" ? "false" : profile.approval_required ? "true" : "false"}
            disabled={profile.mode === "Human"}
            onChange={(e) => handleConfigChange("approval_required", e.target.value === "true")}
            className="bg-[#0a1428] border border-white/10 text-white rounded p-1.5 focus:outline-none focus:border-secondary cursor-pointer"
          >
            <option value="true">GOVERNED</option>
            <option value="false">FULL AUTO</option>
          </select>

          <select 
            value={profile.mode === "Human" ? "None" : profile.ai_model}
            disabled={profile.mode === "Human"}
            onChange={(e) => handleConfigChange("ai_model", e.target.value)}
            className="bg-[#0a1428] border border-white/10 text-white rounded p-1.5 focus:outline-none focus:border-secondary cursor-pointer"
          >
            <option value="None">None</option>
            <option value="qwen3:8b">qwen3:8b</option>
            <option value="llama3">llama3</option>
            <option value="deepseek-coder">deepseek-coder</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Active Sub-view (8 Cols) vs AI Copilot (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Dynamic Workspace dashboard Content */}
        <div className={`lg:col-span-8 border rounded-2xl p-6 transition-all duration-300 ${frameStyles.borderColor} ${frameStyles.shadowGlow} ${frameStyles.bgOverlay}`}>
          
          {/* Header Banner */}
          <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-5 text-[10px] font-mono">
            <span className="text-slate-400 uppercase tracking-widest">
              Tab View: <span className="text-white font-bold">{activeTab}</span>
            </span>
            <span className={`font-bold ${frameStyles.glowText}`}>{frameStyles.banner}</span>
          </div>

          {/* Render Active Tab Sub-view Content */}
          <WorkspaceTabs role={profile.role_route} activeTab={activeTab} triggerAIAction={executeCopilotAction} mode={profile.mode} />

        </div>

        {/* Right Side: Specialized Copilot Deck */}
        <div className="lg:col-span-4 bg-[#050c18] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-[580px]">
          <div>
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Bot className="h-4.5 w-4.5 text-secondary animate-pulse" />
                AI {profile.role} Copilot
              </h3>
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse"></span>
            </div>

            {/* Chat message history feed */}
            <div className="h-[260px] overflow-y-auto space-y-3 pr-1 font-mono text-[10px]">
              {copilotMessages.map((msg, index) => {
                const isUser = msg.startsWith("You:");
                const isSystem = msg.startsWith("System:");
                return (
                  <div 
                    key={index} 
                    className={`p-2.5 rounded-lg border ${
                      isUser ? "bg-white/5 border-white/5 text-slate-300" :
                      isSystem ? "bg-[#060c18] border-white/5 text-slate-500" :
                      "bg-secondary/5 border-secondary/10 text-secondary"
                    }`}
                  >
                    {msg}
                  </div>
                );
              })}
              {loadingCopilot && (
                <div className="flex items-center gap-2 text-slate-500 italic p-1.5">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Agent is executing workflow...</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/5 mt-4">
            
            {/* Action Buttons mapped to Copilot capabilities */}
            <div>
              <div className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-2">Copilot Capabilities</div>
              <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
                <CopilotCapabilities role={profile.role_route} executeAction={executeCopilotAction} />
              </div>
            </div>

            {/* Chat Send input */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input 
                type="text"
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                placeholder="Ask active copilot for suggestions..."
                className="flex-1 bg-[#0a1428] border border-white/10 text-white rounded p-2 text-xs focus:outline-none focus:border-secondary font-mono"
              />
              <button 
                type="submit"
                className="px-3 bg-secondary text-black font-extrabold rounded flex items-center justify-center cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

      </div>

    </div>
  );
}

// ---------------------------------------------------------------------
// COPILOT CAPABILITIES SELECTOR
// ---------------------------------------------------------------------
interface CopilotProps {
  role: string;
  executeAction: (action: string, detail: string) => void;
}

function CopilotCapabilities({ role, executeAction }: CopilotProps) {
  const renderButtons = (caps: { name: string; detail: string }[]) => {
    return caps.map(c => (
      <button
        key={c.name}
        type="button"
        onClick={() => executeAction(c.name, c.detail)}
        className="p-1.5 bg-white/5 hover:bg-secondary/15 hover:text-secondary border border-white/5 rounded text-left truncate cursor-pointer transition-all"
      >
        &bull; {c.name.toUpperCase()}
      </button>
    ));
  };

  switch (role) {
    case "product-manager":
      return renderButtons([
        { name: "Generate PRD", detail: "Structuring draft PRD spec templates." },
        { name: "Generate Roadmap", detail: "Compiling active requirements into roadmap calendar streams." },
        { name: "Prioritize Backlog", detail: "Auto-prioritizing stories by value." },
        { name: "Create Stories", detail: "Grooming acceptance specifications into backlogs." }
      ]);
    case "business-analyst":
      return renderButtons([
        { name: "Generate BRD", detail: "Outputting business specification documentation formats." },
        { name: "Generate FRD", detail: "Structuring OIDC functional logic flows." },
        { name: "Extract Requirements", detail: "Identifying commit deliverables from meeting logs." },
        { name: "Acceptance Criteria", detail: "Writing Gherkin test assertions." }
      ]);
    case "product-owner":
      return renderButtons([
        { name: "Sprint Planning", detail: "Recommending story points assignment trends." },
        { name: "Story Validation", detail: "Auditing stories Definition of Done compliance." },
        { name: "Refine Backlog", detail: "Optimizing story stacks allocation." },
        { name: "Acceptance Suggests", detail: "Drafting acceptance checklists." }
      ]);
    case "developer":
      return renderButtons([
        { name: "Generate Code", detail: "Writing boilerplate routes inside API main files." },
        { name: "Refactor Code", detail: "Simplifying nested uvicorn validation hooks." },
        { name: "Write Unit Tests", detail: "Creating pytest assertions templates." },
        { name: "Explain Code", detail: "Summarizing database model mapping parameters." }
      ]);
    case "dev-lead":
      return renderButtons([
        { name: "Review Architecture", detail: "Auditing SQLite isolation boundaries compliance." },
        { name: "Review Code", detail: "Flagging Sonar code coverage deficiencies." },
        { name: "Workload balancing", detail: "Analyzing assigned stories weightings." },
        { name: "Forecast Delivery", detail: "Estimating sprint completion milestones." }
      ]);
    case "qa":
      return renderButtons([
        { name: "Generate Test Cases", detail: "Compiling verification checklists." },
        { name: "Write Automation", detail: "Drafting Selenium execution scripts." },
        { name: "Execute Testing", detail: "Running QA integration regression sweeps." },
        { name: "Predict Defects", detail: "Analyzing code risks probability ratings." }
      ]);
    case "devops":
      return renderButtons([
        { name: "Deploy", detail: "Pushing updated build image tags to cluster nodes." },
        { name: "Rollback", detail: "Reverting active deployment tags to stable falls." },
        { name: "Scale", detail: "Scaling pod replicas allocations." },
        { name: "Resolve Incident", detail: "Auto-restarting health probes." }
      ]);
    case "architect":
      return renderButtons([
        { name: "Generate HLD", detail: "Drafting structural high-level schemas." },
        { name: "Generate LLD", detail: "Detailing sqlite configuration logic models." },
        { name: "Impact Analysis", detail: "Auditing database migration effects." },
        { name: "Assess Compliance", detail: "Comparing design schemas with SOC2 policies." }
      ]);
    case "executive":
    case "ceo":
      return renderButtons([
        { name: "Forecast Delivery", detail: "Predicting timeline estimations across portfolios." },
        { name: "Optimize Workforce", detail: "Analyzing Human-AI workforce allocation savings." },
        { name: "Risk Forecast", detail: "Calculating risk ratings from open findings." },
        { name: "Strategic Insights", detail: "Analyzing competitor trend inputs." }
      ]);
    default:
      return renderButtons([
        { name: "Optimize Settings", detail: "Tuning system configurations." }
      ]);
  }
}

// ---------------------------------------------------------------------
// WORKSPACE ACTIVE TABS SWITCHER
// ---------------------------------------------------------------------
interface TabProps {
  role: string;
  activeTab: string;
  triggerAIAction: (action: string, detail: string) => void;
  mode: string;
}

function WorkspaceTabs({ role, activeTab, triggerAIAction, mode }: TabProps) {
  // 1. Render specific dashboard widgets matching designation
  if (activeTab === "dashboard") {
    switch (role) {
      case "product-manager":
        return <PMDashboardWidgets triggerAIAction={triggerAIAction} />;
      case "business-analyst":
        return <BADashboardWidgets triggerAIAction={triggerAIAction} />;
      case "product-owner":
        return <PODashboardWidgets triggerAIAction={triggerAIAction} />;
      case "developer":
        return <DevDashboardWidgets triggerAIAction={triggerAIAction} />;
      case "dev-lead":
        return <DevLeadDashboardWidgets triggerAIAction={triggerAIAction} />;
      case "qa":
        return <QADashboardWidgets triggerAIAction={triggerAIAction} />;
      case "devops":
        return <DevOpsDashboardWidgets triggerAIAction={triggerAIAction} />;
      case "architect":
        return <ArchitectDashboardWidgets triggerAIAction={triggerAIAction} />;
      case "executive":
      case "ceo":
        return <ExecutiveDashboardWidgets triggerAIAction={triggerAIAction} />;
      default:
        return <ExecutiveDashboardWidgets triggerAIAction={triggerAIAction} />;
    }
  }

  // 2. Render specialized sub-views for other tabs
  // Generic / Fallback module representations to ensure premium visual quality
  switch (activeTab) {
    case "prd-workspace":
    case "brd-workspace":
    case "frd-workspace":
      return <DocumentWorkspaceTab triggerAIAction={triggerAIAction} title={activeTab.toUpperCase()} />;
    case "roadmaps":
      return <RoadmapWorkspaceTab />;
    case "backlog":
    case "backlog-refinement":
      return <BacklogWorkspaceTab triggerAIAction={triggerAIAction} />;
    case "meeting-intelligence":
      return <MeetingIntelligenceTab triggerAIAction={triggerAIAction} />;
    case "product-brain":
      return <ProductBrainSearchTab />;
    case "autonomous-tasks":
    case "ai-performance":
      return <AIPerformanceTab role={role} />;
    case "approval-queue":
    case "approvals":
      return <ApprovalsQueueTab triggerAIAction={triggerAIAction} />;
    case "requirements-hub":
      return <RequirementsHubTab triggerAIAction={triggerAIAction} />;
    case "traceability-matrix":
      return <TraceabilityMatrixTab />;
    case "sprint-board":
      return <SprintBoardTab triggerAIAction={triggerAIAction} />;
    case "story-validation":
    case "acceptance-center":
      return <AcceptanceValidationTab triggerAIAction={triggerAIAction} />;
    case "my-work":
      return <DeveloperWorkTab triggerAIAction={triggerAIAction} />;
    case "code-assistant":
      return <CodeAssistantTab triggerAIAction={triggerAIAction} />;
    case "pull-requests":
      return <PullRequestsTab triggerAIAction={triggerAIAction} />;
    case "documentation":
      return <DocumentationTab triggerAIAction={triggerAIAction} />;
    case "engineering-chat":
      return <EngineeringChatTab triggerAIAction={triggerAIAction} />;
    case "test-cases":
      return <TestCasesTab triggerAIAction={triggerAIAction} />;
    case "automation":
      return <AutomationTab triggerAIAction={triggerAIAction} />;
    case "defects":
      return <DefectsTab triggerAIAction={triggerAIAction} />;
    case "regression":
      return <RegressionTab triggerAIAction={triggerAIAction} />;
    case "deployments":
    case "pipelines":
      return <PipelinesTab triggerAIAction={triggerAIAction} />;
    case "infrastructure":
      return <InfrastructureTab triggerAIAction={triggerAIAction} />;
    case "monitoring":
    case "system-health":
      return <MonitoringTab />;
    case "incidents":
      return <IncidentsTab triggerAIAction={triggerAIAction} />;
    case "system-designs":
      return <SystemDesignsTab triggerAIAction={triggerAIAction} />;
    case "dependencies":
      return <DependenciesTab />;
    case "technical-standards":
      return <TechnicalStandardsTab />;
    case "portfolio":
      return <PortfolioTab />;
    case "strategic-initiatives":
      return <StrategicInitiativesTab />;
    case "delivery-health":
      return <DeliveryHealthTab />;
    case "workforce-center":
      return <WorkforceCenterTab />;
    case "resource-planning":
      return <ResourcePlanningTab />;
    case "risk-center":
      return <RiskCenterTab />;
    default:
      return (
        <div className="p-8 text-center text-slate-500 font-mono text-xs">
          Sub-view module [ {activeTab} ] loading parameters...
        </div>
      );
  }
}

// ---------------------------------------------------------------------
// MODULE 1: PRODUCT MANAGER OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function PMDashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-wider text-slate-500">Product Health</span>
          <div className="text-base font-bold text-white mt-1">92.4% Optimal</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-wider text-slate-500">Feature Velocity</span>
          <div className="text-base font-bold text-accent mt-1">14.8 Pts / wk</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase tracking-wider text-slate-500">Roadmap Progress</span>
          <div className="text-base font-bold text-secondary mt-1">8 / 12 Milestones</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5">
        <h4 className="text-xs font-mono text-white mb-4 uppercase">Pending Product Decisions</h4>
        <div className="space-y-2.5 text-[10px] font-mono">
          <div className="p-2 bg-white/[0.01] border border-white/5 rounded flex justify-between items-center">
            <span>OAuth SSO Sign-on gateway specs</span>
            <span className="text-amber-400 font-bold">AWAITING REVIEW</span>
          </div>
          <div className="p-2 bg-white/[0.01] border border-white/5 rounded flex justify-between items-center">
            <span>Biometric encryption database parameters</span>
            <span className="text-accent font-bold font-bold">APPROVED</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 2: BA OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function BADashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Req Progress</span>
          <div className="text-sm font-bold text-white mt-1">45 Specs Loaded</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Pending Clarify</span>
          <div className="text-sm font-bold text-amber-400 mt-1">3 Items</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Business Risks</span>
          <div className="text-sm font-bold text-rose-400 mt-1">0 Critical</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Req Coverage</span>
          <div className="text-sm font-bold text-accent mt-1">98.5% Test Map</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">Requirements Feed Traceability</h4>
        <div className="space-y-2 text-[9px] font-mono text-slate-300">
          <div className="flex justify-between border-b border-white/5 py-1">
            <span>REQ-109: Biometric crypt hook</span>
            <span className="text-accent">VERIFIED &bull; TC-CRYPT-92</span>
          </div>
          <div className="flex justify-between border-b border-white/5 py-1">
            <span>REQ-110: Tenant boundary firewall rules</span>
            <span className="text-amber-400">IN PROGRESS &bull; TC-FW-12</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 3: PO OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function PODashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Sprint Health</span>
          <div className="text-sm font-bold text-white mt-1">94% Stable</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Story Readiness</span>
          <div className="text-sm font-bold text-accent mt-1">14 / 15 ready</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Acceptance Rate</span>
          <div className="text-sm font-bold text-secondary mt-1">92.4% Approval</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Sprint Velocity</span>
          <div className="text-sm font-bold text-white mt-1">85 pts / sprint</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 text-xs font-mono text-slate-400">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">Active Sprint Backlog Statistics</h4>
        <div className="space-y-2 text-[10px]">
          <div className="flex justify-between">
            <span>Sprint Scope Points Completed:</span>
            <span className="text-white font-bold">48 / 85 Pts</span>
          </div>
          <div className="flex justify-between">
            <span>Bugs Blockers Active:</span>
            <span className="text-rose-400 font-bold">1 Blocked Story</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 4: DEVELOPER OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function DevDashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Assigned Stories</span>
          <div className="text-sm font-bold text-white mt-1">3 Stories</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Code Quality</span>
          <div className="text-sm font-bold text-accent mt-1">94.8% Sonar</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Pull Requests</span>
          <div className="text-sm font-bold text-secondary mt-1">2 Open PRs</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Sprint Progress</span>
          <div className="text-sm font-bold text-white mt-1">45% Complete</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 font-mono text-xs text-slate-400">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">My Active Tasks checklist</h4>
        <div className="space-y-2 text-[10px]">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-accent" />
            <span>Refactor main.py uvicorn middleware</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-slate-600" />
            <span>Draft unit test scripts for Decisions endpoints</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 5: DEV LEAD OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function DevLeadDashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Team Velocity</span>
          <div className="text-sm font-bold text-white mt-1">82 Pts Average</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Lead Time</span>
          <div className="text-sm font-bold text-accent mt-1">4.2 Days</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Cycle Time</span>
          <div className="text-sm font-bold text-secondary mt-1">1.8 Days</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Engineering Health</span>
          <div className="text-sm font-bold text-white mt-1">96.8% Optimal</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">Engineering Cycle Time Trends</h4>
        <div className="h-[140px] text-xs font-mono">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[
              { name: "Sprint 9", cycle: 2.5 },
              { name: "Sprint 10", cycle: 2.1 },
              { name: "Sprint 11", cycle: 1.8 },
              { name: "Sprint 12", cycle: 1.8 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff03" />
              <XAxis dataKey="name" stroke="#475569" fontSize={9} />
              <YAxis stroke="#475569" fontSize={9} />
              <Tooltip contentStyle={{ backgroundColor: "#0a1428", borderColor: "#ffffff10" }} />
              <Line type="monotone" dataKey="cycle" stroke="#00ffb2" strokeWidth={2} name="Cycle Time (Days)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 6: QA OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function QADashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Defect Trends</span>
          <div className="text-sm font-bold text-rose-400 mt-1">3 Active Bugs</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Auto Coverage</span>
          <div className="text-sm font-bold text-accent mt-1">88.5% pytest</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Escaped Defects</span>
          <div className="text-sm font-bold text-white mt-1">1.48% Ratio</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Release Quality</span>
          <div className="text-sm font-bold text-secondary mt-1">PASSED</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 text-xs font-mono text-slate-400">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">Active Quality Gates Validation</h4>
        <div className="space-y-2 text-[10px]">
          <div className="flex justify-between items-center border-b border-white/5 py-1">
            <span>Regression Suite Sweeps</span>
            <span className="text-accent font-bold">100% COMPLETE</span>
          </div>
          <div className="flex justify-between items-center border-b border-white/5 py-1">
            <span>Dynamic Code Scanner Compliance</span>
            <span className="text-accent font-bold">PASSED</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 7: DEVOPS OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function DevOpsDashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Deploy Freq</span>
          <div className="text-sm font-bold text-white mt-1">12 / Day</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Cluster Health</span>
          <div className="text-sm font-bold text-accent mt-1">99.98% Normal</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Failure Rate</span>
          <div className="text-sm font-bold text-rose-400 mt-1">0.8% Ratio</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Incident MTTR</span>
          <div className="text-sm font-bold text-secondary mt-1">15 Mins</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 font-mono text-xs text-slate-400">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">Cluster Telemetry Monitoring</h4>
        <div className="space-y-2 text-[10px]">
          <div className="flex justify-between">
            <span>Active Kubernetes Replicas:</span>
            <span className="text-white font-bold">12 / 12 Pods active</span>
          </div>
          <div className="flex justify-between">
            <span>Ingress Response Latency:</span>
            <span className="text-accent font-bold">42ms Average</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 8: ARCHITECT OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function ArchitectDashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Architecture Health</span>
          <div className="text-sm font-bold text-accent mt-1">98.5% SOC2</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Dependency Risks</span>
          <div className="text-sm font-bold text-white mt-1">Low (0 critical)</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Technical Debt</span>
          <div className="text-sm font-bold text-secondary mt-1">A- Standard</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Review Status</span>
          <div className="text-sm font-bold text-white mt-1">14 Specs Cleared</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 text-xs font-mono text-slate-400">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">Arch Design Compliance checklist</h4>
        <div className="space-y-2 text-[10px]">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-accent" />
            <span>SQLite isolated database partitions validation</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-accent" />
            <span>OIDC auth token validation security guidelines</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// MODULE 9: EXECUTIVE OS DASHBOARD WIDGETS
// ---------------------------------------------------------------------
function ExecutiveDashboardWidgets({ triggerAIAction }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 font-mono text-xs text-slate-400">
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Revenue Yield</span>
          <div className="text-sm font-bold text-white mt-1">$1.48M Est</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Delivery Conf.</span>
          <div className="text-sm font-bold text-accent mt-1">94.2%</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Portfolio Health</span>
          <div className="text-sm font-bold text-secondary mt-1">ON TRACK</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5">
          <span className="text-[9px] uppercase text-slate-500">Cost Efficiency</span>
          <div className="text-sm font-bold text-white mt-1">78.5% ROI</div>
        </div>
        <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 col-span-2 md:col-span-1">
          <span className="text-[9px] uppercase text-slate-500">AI Adoption</span>
          <div className="text-sm font-bold text-accent mt-1">62.8% Ratio</div>
        </div>
      </div>

      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 text-xs font-mono text-slate-400">
        <h4 className="text-xs font-mono text-white mb-3 uppercase">Strategic Enterprise Initiatives Status</h4>
        <div className="space-y-2 text-[10px]">
          <div className="flex justify-between border-b border-white/5 py-1.5">
            <span>Initiative A: Cloud tenant partitioning schema implementation</span>
            <span className="text-accent font-bold">100% COMPLETE</span>
          </div>
          <div className="flex justify-between border-b border-white/5 py-1.5">
            <span>Initiative B: Autonomous Agent Marketplace deployment</span>
            <span className="text-secondary font-bold">85% ACTIVE</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// DYNAMIC TABS RENDER SUB-VIEWS
// ---------------------------------------------------------------------

function DocumentWorkspaceTab({ triggerAIAction, title }: { triggerAIAction: any; title: string }) {
  const [content, setContent] = useState("");
  
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">{title} DOCUMENT DRAFTER</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-4">
        <textarea 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Enter parameters or requirements details to generate a complete ${title}...`}
          className="w-full h-32 bg-[#0a1428] border border-white/10 text-white rounded p-3 text-xs focus:outline-none focus:border-secondary font-sans"
        />
        <button 
          onClick={() => {
            triggerAIAction(`Draft ${title}`, `Drafting document based on user input parameters.`);
            setContent(`// AI Generated ${title} Specifications Draft\n\n## Section 1: Objective\nThe platform requires dynamic multi-tenant cloud partitioning database routes to allow role redirection.\n\n## Section 2: Functional Scope\nValidate session tokens on every API gateway handler.`);
          }}
          className="px-4 py-2 bg-secondary text-black font-extrabold rounded text-xs cursor-pointer"
        >
          GENERATE DOCUMENT
        </button>
      </div>
    </div>
  );
}

function RoadmapWorkspaceTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Product Roadmaps Calendar</h3>
      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 space-y-3 font-mono text-[10px] text-slate-400">
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded flex justify-between">
          <div>
            <div className="font-bold text-white">Milestone A: Core Platform OS v4.1 Release</div>
            <div className="text-[9px] text-slate-500 mt-1">Tenant isolation schema, admin overrides controls</div>
          </div>
          <span className="text-accent font-bold text-right">Q2 TARGET</span>
        </div>
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded flex justify-between">
          <div>
            <div className="font-bold text-white">Milestone B: Dynamic Agent Marketplace procurement storefront</div>
            <div className="text-[9px] text-slate-500 mt-1">Deploy pre-built AI configurations, monitor CPU costs</div>
          </div>
          <span className="text-secondary font-bold text-right">Q3 TARGET</span>
        </div>
      </div>
    </div>
  );
}

function BacklogWorkspaceTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-white uppercase">Active Story Backlog</h3>
        <button 
          onClick={() => triggerAIAction("Prioritize Backlog", "Re-ranking backlog features based on ROI and complexity metrics.")}
          className="px-3 py-1.5 bg-white/5 hover:bg-secondary/15 hover:text-secondary border border-white/5 text-[9px] font-mono font-bold rounded cursor-pointer"
        >
          RUN AI PRIORITIZE
        </button>
      </div>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 divide-y divide-white/5">
        <div className="py-2 flex justify-between">
          <span>US-201: Setup Okta SSO routes mapping</span>
          <span className="text-accent">PRIORITY 1</span>
        </div>
        <div className="py-2 flex justify-between">
          <span>US-202: Write pytest schemas verification assertions</span>
          <span className="text-secondary">PRIORITY 2</span>
        </div>
      </div>
    </div>
  );
}

function MeetingIntelligenceTab({ triggerAIAction }: any) {
  const [transcript, setTranscript] = useState("");
  
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Meeting Transcript Uploader</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-3">
        <textarea 
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Paste meeting transcript details (speaker, transcript content)..."
          className="w-full h-24 bg-[#0a1428] border border-white/10 text-white rounded p-3 text-xs focus:outline-none focus:border-secondary font-mono"
        />
        <button 
          onClick={() => {
            triggerAIAction("Upload Transcript", "Ingesting transcript details to extract product specifications.");
            setTranscript("");
          }}
          className="px-4 py-2 bg-secondary text-black font-extrabold rounded text-xs cursor-pointer"
        >
          UPLOAD TRANSCRIPT
        </button>
      </div>
    </div>
  );
}

function ProductBrainSearchTab() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    try {
      const res = await fetch(`http://localhost:8000/api/memory/search?q=${query}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Vector Memory Search Portal</h3>
      <form onSubmit={handleSearch} className="flex gap-2">
        <input 
          type="text"
          required
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search corporate memory (e.g. SQLite, Deploy)..."
          className="flex-1 bg-[#0a1428] border border-white/10 text-white rounded p-2 text-xs focus:outline-none focus:border-secondary font-mono"
        />
        <button 
          type="submit"
          className="px-3 bg-secondary text-black font-extrabold rounded flex items-center justify-center cursor-pointer text-xs"
        >
          {searching ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
        </button>
      </form>

      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-3 max-h-[200px] overflow-y-auto pr-1">
        {results.length === 0 ? (
          <div className="text-[10px] font-mono text-slate-500 italic">No search queries inputted. Try searching "SQLite" or "QA".</div>
        ) : (
          results.map((r, idx) => (
            <div key={idx} className="p-2.5 bg-white/[0.01] border border-white/5 rounded font-mono text-[9px]">
              <div className="font-bold text-white flex justify-between">
                <span>{r.title}</span>
                <span className="text-secondary">{r.type.toUpperCase()}</span>
              </div>
              <div className="text-slate-400 mt-1 font-sans">{r.detail}</div>
              <div className="text-accent mt-1 italic">Recommendation: {r.ai_summary}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function AIPerformanceTab({ role }: { role: string }) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Autonomous Agent Performance logs</h3>
      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 space-y-3 font-mono text-[10px] text-slate-400">
        <div className="flex justify-between">
          <span>AI Designation:</span>
          <span className="text-white font-bold">AI {role.toUpperCase()}</span>
        </div>
        <div className="flex justify-between">
          <span>Autonomy Level:</span>
          <span className="text-accent font-bold">ACTIVE (Full Auto)</span>
        </div>
        <div className="flex justify-between">
          <span>Token Utilization:</span>
          <span className="text-white font-bold">482,902 tokens / day</span>
        </div>
        <div className="flex justify-between">
          <span>Cost Savings Yielded:</span>
          <span className="text-secondary font-bold">$3,800.00 Saved</span>
        </div>
      </div>
    </div>
  );
}

function ApprovalsQueueTab({ triggerAIAction }: any) {
  const [approvals, setApprovals] = useState<any[]>([]);

  useEffect(() => {
    async function fetchApprovals() {
      try {
        const res = await fetch("http://localhost:8000/api/approvals");
        if (res.ok) {
          const data = await res.json();
          setApprovals(data);
        }
      } catch (err) {
        console.log(err);
      }
    }
    fetchApprovals();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:8000/api/approvals/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Approved", comments: "Approved via active approvals queue." })
      });
      if (res.ok) {
        setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: "Approved" } : a));
        triggerAIAction("Approve Task", `Approved governance item ID: ${id}`);
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Active Approvals Queue</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-2 text-[10px] font-mono">
        {approvals.length === 0 ? (
          <div className="text-slate-500 italic">No pending approval requests logged.</div>
        ) : (
          approvals.map(a => (
            <div key={a.id} className="p-2.5 bg-white/[0.01] border border-white/5 rounded flex justify-between items-center">
              <div>
                <div className="font-bold text-white">{a.item_title}</div>
                <div className="text-slate-500 mt-1">Role Gate: {a.chain_step} &bull; Recommendation: {a.ai_summary}</div>
              </div>
              {a.status === "Pending" ? (
                <button 
                  onClick={() => handleApprove(a.id)}
                  className="px-2 py-1 bg-accent text-black font-extrabold rounded text-[9px] cursor-pointer hover:shadow-accent/20 transition-all"
                >
                  APPROVE
                </button>
              ) : (
                <span className="text-accent font-bold">APPROVED</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function RequirementsHubTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-white uppercase">Requirements Hub Specs</h3>
        <button 
          onClick={() => triggerAIAction("Generate BRD", "Running AI BRD generator over active stakeholder requests.")}
          className="px-3 py-1.5 bg-white/5 hover:bg-secondary/15 hover:text-secondary border border-white/5 text-[9px] font-mono font-bold rounded cursor-pointer"
        >
          GENERATE BRD
        </button>
      </div>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 divide-y divide-white/5">
        <div className="py-2.5 flex justify-between">
          <span>BRD-90: OIDC identity token security protocols</span>
          <span className="text-accent font-bold">APPROVED</span>
        </div>
        <div className="py-2.5 flex justify-between">
          <span>FRD-91: SQLite partition backup mapping cron jobs</span>
          <span className="text-amber-400 font-bold">IN REVIEW</span>
        </div>
      </div>
    </div>
  );
}

function TraceabilityMatrixTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Requirements Traceability Matrix</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 overflow-x-auto text-[10px] font-mono text-slate-300">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-slate-500 uppercase">
              <th className="pb-2">Req ID</th>
              <th className="pb-2">Functional Spec</th>
              <th className="pb-2">Test Case ID</th>
              <th className="pb-2 text-right">Verification Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            <tr>
              <td className="py-2.5">REQ-101</td>
              <td className="py-2.5">FS-101 (OIDC Authentication)</td>
              <td className="py-2.5 text-slate-400">TC-OIDC-98</td>
              <td className="py-2.5 text-right text-accent font-bold">VERIFIED</td>
            </tr>
            <tr>
              <td className="py-2.5">REQ-102</td>
              <td className="py-2.5">FS-102 (Biometric Encrypted DB)</td>
              <td className="py-2.5 text-slate-400">TC-CRYPT-12</td>
              <td className="py-2.5 text-right text-amber-400 font-bold">UNVERIFIED</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SprintBoardTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Active Sprint board</h3>
      <div className="grid grid-cols-3 gap-3 text-[10px] font-mono">
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg space-y-2">
          <div className="text-slate-500 border-b border-white/5 pb-1 uppercase">TODO</div>
          <div className="p-2 bg-white/5 rounded border border-white/5 text-white font-sans">Setup auth database maps</div>
        </div>
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg space-y-2">
          <div className="text-secondary border-b border-white/5 pb-1 uppercase">IN PROGRESS</div>
          <div className="p-2 bg-secondary/5 rounded border border-secondary/20 text-white font-sans">Implement CORS middlewares</div>
        </div>
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg space-y-2">
          <div className="text-accent border-b border-white/5 pb-1 uppercase">DONE</div>
          <div className="p-2 bg-accent/5 rounded border border-accent/20 text-white font-sans">Initialize seeder roles</div>
        </div>
      </div>
    </div>
  );
}

function AcceptanceValidationTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-white uppercase">Acceptance Validation Checklist</h3>
        <button 
          onClick={() => triggerAIAction("Story Validation", "Running validation scans over active story acceptance criteria.")}
          className="px-3 py-1.5 bg-white/5 hover:bg-secondary/15 hover:text-secondary border border-white/5 text-[9px] font-mono font-bold rounded cursor-pointer"
        >
          VALIDATE STORY ACCEPTANCE
        </button>
      </div>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-3 text-[10px] font-mono">
        <div className="flex items-center justify-between p-2.5 bg-white/[0.01] border border-white/5 rounded">
          <span>1. OIDC Token signature validates key constraints</span>
          <span className="text-accent font-bold">PASSED</span>
        </div>
        <div className="flex items-center justify-between p-2.5 bg-white/[0.01] border border-white/5 rounded">
          <span>2. SQLite partition generates unique disk files</span>
          <span className="text-accent font-bold">PASSED</span>
        </div>
      </div>
    </div>
  );
}

function DeveloperWorkTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">My Assigned Developer Tasks</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-3 text-[10px] font-mono">
        <div className="flex items-center justify-between p-2 bg-white/[0.01] border border-white/5 rounded">
          <span>US-201: Setup Okta SSO authentication endpoints</span>
          <span className="text-secondary font-bold">IN PROGRESS</span>
        </div>
        <div className="flex items-center justify-between p-2 bg-white/[0.01] border border-white/5 rounded">
          <span>US-202: Write pytest schemas database tests</span>
          <span className="text-slate-500 font-bold">TODO</span>
        </div>
      </div>
    </div>
  );
}

function CodeAssistantTab({ triggerAIAction }: any) {
  const [prompt, setPrompt] = useState("");
  const [code, setCode] = useState("// AI Developer Assistant is ready. Enter prompt and click generate.");

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">AI Developer Code Console</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-3">
        <pre className="bg-[#020610] p-4 rounded text-emerald-400 font-mono text-[10px] h-[120px] border border-white/5 select-text overflow-x-auto">
          {code}
        </pre>
        <div className="flex gap-2">
          <input 
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Write a python decorator function to check token expiration..."
            className="flex-1 bg-[#0a1428] border border-white/10 text-white rounded p-2 text-xs focus:outline-none focus:border-secondary font-mono"
          />
          <button 
            onClick={() => {
              triggerAIAction("Generate Code", `Prompt: '${prompt}'`);
              setCode(`def check_token(func):\n    def wrapper(*args, **kwargs):\n        # AI Generated code\n        print("Validating session token signature...")\n        return func(*args, **kwargs)\n    return wrapper`);
              setPrompt("");
            }}
            className="px-3 bg-secondary text-black font-extrabold rounded flex items-center justify-center cursor-pointer text-xs"
          >
            GENERATE
          </button>
        </div>
      </div>
    </div>
  );
}

function PullRequestsTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Open Pull Requests Review Queue</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-2.5 text-[10px] font-mono">
        <div className="p-2.5 bg-white/[0.01] border border-white/5 rounded flex justify-between items-center">
          <span>PR #190: CORS Middleware updates</span>
          <button 
            onClick={() => triggerAIAction("Review Code", "Executing active PR reviews scanning algorithms.")}
            className="px-2 py-1 bg-secondary text-black font-extrabold rounded text-[9px] cursor-pointer"
          >
            RUN REVIEW
          </button>
        </div>
      </div>
    </div>
  );
}

function DocumentationTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Engineering Documentation</h3>
      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5 font-mono text-[10px] text-slate-400 space-y-2">
        <div className="font-bold text-white">1. Developer Workspace Operations</div>
        <p className="font-sans">The developer environment connects via local uvicorn ports and reads session configurations. Changes require manual restarts or hot-reload configurations.</p>
      </div>
    </div>
  );
}

function EngineeringChatTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Engineering Workspace Chat Room</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-400 space-y-2 h-[120px] overflow-y-auto">
        <div><span className="text-white font-bold">P. Parker:</span> CORS middleware updates complete. PR #190 is open.</div>
        <div><span className="text-secondary font-bold">AI Developer:</span> Pytest assertion runs logged. 0 syntax compilation errors.</div>
      </div>
    </div>
  );
}

function TestCasesTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">QA Test Cases Registry</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 divide-y divide-white/5">
        <div className="py-2.5 flex justify-between">
          <span>TC-OIDC-98: SSO login token validations signature checks</span>
          <span className="text-accent font-bold">PASSED</span>
        </div>
        <div className="py-2.5 flex justify-between">
          <span>TC-CRYPT-12: SQLite unique disk partitioning security check</span>
          <span className="text-amber-400 font-bold">UNVERIFIED</span>
        </div>
      </div>
    </div>
  );
}

function AutomationTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-white uppercase">QA Automation test scripts</h3>
        <button 
          onClick={() => triggerAIAction("Write Automation", "Generating Selenium script templates for OIDC logins.")}
          className="px-3 py-1.5 bg-white/5 hover:bg-secondary/15 hover:text-secondary border border-white/5 text-[9px] font-mono font-bold rounded cursor-pointer"
        >
          GENERATE SCRIPTS
        </button>
      </div>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-400 font-sans space-y-2">
        <div className="font-bold text-white font-mono">1. test_auth_sso.py (Pytest Selenium)</div>
        <p>Checks OAuth login gates redirect URLs dynamically on cyberdyne/stark domains.</p>
      </div>
    </div>
  );
}

function DefectsTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">QA Defects Backlog</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 space-y-2.5">
        <div className="p-2.5 bg-white/[0.01] border border-white/5 rounded flex justify-between">
          <span>BUG-22: CORS middleware cuts off local workspaces redirects</span>
          <span className="text-rose-400 font-bold">OPEN</span>
        </div>
      </div>
    </div>
  );
}

function RegressionTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">QA Regression suites</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-400 space-y-2">
        <div className="flex justify-between">
          <span>Total Regression Suites runs:</span>
          <span className="text-white font-bold">14 Sweeps</span>
        </div>
        <div className="flex justify-between">
          <span>Success Rate Average:</span>
          <span className="text-accent font-bold">98.5% Passed</span>
        </div>
      </div>
    </div>
  );
}

function PipelinesTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-white uppercase">CI/CD Release Pipelines</h3>
        <button 
          onClick={() => triggerAIAction("Deploy", "Pushing build tags to Kubernetes deployment node.")}
          className="px-3 py-1.5 bg-accent text-black font-mono font-extrabold text-[9px] rounded cursor-pointer"
        >
          DEPLOY TO PROD
        </button>
      </div>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-3 text-[10px] font-mono text-slate-400">
        <div className="flex justify-between items-center p-2.5 bg-white/[0.01] border border-white/5 rounded">
          <span>API Container Cluster deployment</span>
          <span className="text-accent font-bold">RUNNING (v4.1.2)</span>
        </div>
      </div>
    </div>
  );
}

function InfrastructureTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">DevOps Infrastructure Nodes</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 space-y-3 text-[10px] font-mono text-slate-400">
        <div className="flex justify-between">
          <span>Cluster Namespace partitions:</span>
          <span className="text-white font-bold">icdf-staging-402</span>
        </div>
        <div className="flex justify-between">
          <span>Replica Pods counts:</span>
          <span className="text-accent font-bold">12 Active pods</span>
        </div>
      </div>
    </div>
  );
}

function MonitoringTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">System Metrics Monitoring</h3>
      <div className="bg-[#050c18] p-5 rounded-xl border border-white/5">
        <div className="h-[140px] text-xs font-mono">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[
              { name: "10:00", CPU: 24 },
              { name: "11:00", CPU: 38 },
              { name: "12:00", CPU: 42 },
              { name: "13:00", CPU: 35 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff03" />
              <XAxis dataKey="name" stroke="#475569" fontSize={9} />
              <YAxis stroke="#475569" fontSize={9} />
              <Tooltip contentStyle={{ backgroundColor: "#0a1428", borderColor: "#ffffff10" }} />
              <Area type="monotone" dataKey="CPU" fill="#00e5ff" stroke="#00e5ff" name="CPU Load (%)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function IncidentsTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">DevOps Incidents log</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-400 space-y-3">
        <div className="p-2.5 bg-rose-500/5 border border-rose-500/20 rounded flex justify-between items-center">
          <span>Critical Warning: Replica set count mismatch on namespaces</span>
          <button 
            onClick={() => triggerAIAction("Resolve Incident", "Running auto-healing pods restart command tags.")}
            className="px-2 py-1 bg-rose-500 text-white font-extrabold rounded text-[9px] cursor-pointer"
          >
            MITIGATE
          </button>
        </div>
      </div>
    </div>
  );
}

function SystemDesignsTab({ triggerAIAction }: any) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Architect System Design Schemas</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-400 space-y-2">
        <div className="font-bold text-white">System Architecture Mapping: OIDC Auth flow gateways</div>
        <p className="font-sans">Details API middleware token parsing boundaries isolated via SQLite database partitions on backend.</p>
      </div>
    </div>
  );
}

function DependenciesTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Architect Dependencies Matrix</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300">
        <div className="flex justify-between border-b border-white/5 py-1.5">
          <span>Component A: Auth Service routes</span>
          <span className="text-secondary font-bold">Depends on SQLite DB migrations</span>
        </div>
      </div>
    </div>
  );
}

function TechnicalStandardsTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Technical coding Standards Guidelines</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-400 space-y-2">
        <div className="font-bold text-white">Standard 01: Zero config local database mapping</div>
        <p className="font-sans">All local demo execution instances must map database outputs directly via local SQLite .db files to prevent migration lockout errors.</p>
      </div>
    </div>
  );
}

function PortfolioTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Portfolio Initiatives Summary</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 space-y-2">
        <div className="flex justify-between">
          <span>Active Portfolios:</span>
          <span className="text-white font-bold">4 strategic items loaded</span>
        </div>
      </div>
    </div>
  );
}

function StrategicInitiativesTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Strategic Initiatives Status</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 space-y-2">
        <div className="flex justify-between">
          <span>Initiative: Dynamic AI Agent procurement storefront</span>
          <span className="text-accent font-bold">85% COMPLETE</span>
        </div>
      </div>
    </div>
  );
}

function DeliveryHealthTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Delivery Health and Confidence metrics</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 space-y-2">
        <div className="flex justify-between">
          <span>Confidence Score:</span>
          <span className="text-accent font-bold">94.2%</span>
        </div>
      </div>
    </div>
  );
}

function WorkforceCenterTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Workforce Allocation Center</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 space-y-2">
        <div className="flex justify-between">
          <span>Total active roles:</span>
          <span className="text-white font-bold">11 designations</span>
        </div>
      </div>
    </div>
  );
}

function ResourcePlanningTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Resource Planning & Cost analytics</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 space-y-2">
        <div className="flex justify-between">
          <span>Cost Savings (SaaS):</span>
          <span className="text-accent font-bold">$18,200.00 Saved</span>
        </div>
      </div>
    </div>
  );
}

function RiskCenterTab() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-white uppercase">Enterprise Risk center</h3>
      <div className="bg-[#050c18] p-4 rounded-xl border border-white/5 text-[10px] font-mono text-slate-300 space-y-2">
        <div className="flex justify-between">
          <span>Active Strategic Risks:</span>
          <span className="text-accent font-bold">0 critical risks logged</span>
        </div>
      </div>
    </div>
  );
}
