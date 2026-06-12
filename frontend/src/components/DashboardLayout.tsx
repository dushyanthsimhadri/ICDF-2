"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { 
  LayoutDashboard, Users, Brain, Compass, Store, Bot, TrendingUp, CheckSquare, 
  Search, GitPullRequest, ShieldCheck, Activity, Settings, Building, Users2, 
  UserCheck, ShieldAlert, FileText, MessageSquare, Code, Server, Database, Sliders,
  AlertTriangle, ArrowLeft, Orbit, Layers
} from "lucide-react";

interface TelemetryData {
  ai_adoption_score: number;
  total_savings: number;
  delivery_confidence: number;
  blockers_count: number;
  application_status: string;
}

interface Tenant {
  id: string;
  name: string;
}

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

// Map tab names to appropriate icons
const iconMap: Record<string, any> = {
  "dashboard": LayoutDashboard,
  "prd-workspace": FileText,
  "roadmaps": Layers, // Fallback icon
  "backlog": Compass,
  "meeting-intelligence": MessageSquare,
  "product-brain": Brain,
  "ai-suggestions": Bot,
  "autonomous-tasks": CheckSquare,
  "approval-queue": ShieldAlert,
  "ai-performance": TrendingUp,
  "requirements-hub": FileText,
  "stakeholders": Users,
  "brd-workspace": FileText,
  "frd-workspace": FileText,
  "traceability-matrix": Compass,
  "approvals": ShieldCheck,
  "sprint-board": Compass,
  "backlog-refinement": Compass,
  "story-validation": UserCheck,
  "acceptance-center": ShieldCheck,
  "release-planning": GitPullRequest,
  "my-work": Users2,
  "code-assistant": Code,
  "pull-requests": GitPullRequest,
  "documentation": FileText,
  "engineering-chat": MessageSquare,
  "learning-hub": Brain,
  "team-velocity": TrendingUp,
  "sprint-tracking": Compass,
  "code-reviews": Code,
  "architecture-reviews": ShieldCheck,
  "technical-debt": AlertTriangle,
  "delivery-metrics": Activity,
  "test-cases": FileText,
  "automation": Code,
  "defects": AlertTriangle,
  "regression": Compass,
  "release-validation": ShieldCheck,
  "quality-reports": Activity,
  "deployments": Server,
  "pipelines": GitPullRequest,
  "infrastructure": Database,
  "monitoring": Activity,
  "incidents": ShieldAlert,
  "release-center": GitPullRequest,
  "system-designs": Layers,
  "dependencies": Compass,
  "technical-standards": ShieldCheck,
  "architecture-decisions": CheckSquare,
  "portfolio": Layers,
  "strategic-initiatives": Compass,
  "delivery-health": Activity,
  "workforce-center": Users,
  "resource-planning": Sliders,
  "risk-center": ShieldAlert,
  "system-health": Activity
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const [session, setSession] = useState<ProfilePreset | null>(null);
  const [globalModeOverride, setGlobalModeOverride] = useState(false); // Switch to see Core OS navigation

  const [telemetry, setTelemetry] = useState<TelemetryData>({
    ai_adoption_score: 55.4,
    total_savings: 18200.0,
    delivery_confidence: 84.5,
    blockers_count: 1,
    application_status: "Active"
  });

  const [tenants, setTenants] = useState<Tenant[]>([
    { id: "acme", name: "Acme Corp (Enterprise Tenant)" }
  ]);
  const [selectedTenant, setSelectedTenant] = useState("acme");

  useEffect(() => {
    const saved = localStorage.getItem("icdf_session");
    if (saved) {
      setSession(JSON.parse(saved));
    } else {
      const fallback = PRESETS[0];
      localStorage.setItem("icdf_session", JSON.stringify(fallback));
      setSession(fallback);
    }

    const savedTenant = localStorage.getItem("icdf_tenant");
    if (savedTenant) {
      setSelectedTenant(savedTenant);
    }
  }, [pathname]);

  useEffect(() => {
    async function fetchTelemetryAndTenants() {
      try {
        const effRes = await fetch("http://localhost:8000/api/workforce/efficiency");
        const delRes = await fetch("http://localhost:8000/api/delivery/status");
        const tenRes = await fetch("http://localhost:8000/api/tenants");
        
        if (effRes.ok && delRes.ok) {
          const effData = await effRes.json();
          const delData = await delRes.json();
          setTelemetry({
            ai_adoption_score: effData.ai_adoption_score,
            total_savings: effData.total_savings,
            delivery_confidence: delData.delivery_confidence,
            blockers_count: delData.blockers_count,
            application_status: "Active"
          });
        }
        if (tenRes.ok) {
          const tenData = await tenRes.json();
          setTenants(tenData);
        }
      } catch (err) {
        console.log("Telemetry fetch failed, using fallback mocks", err);
      }
    }
    fetchTelemetryAndTenants();
    const interval = setInterval(fetchTelemetryAndTenants, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleProfileSwitch = (roleRoute: string) => {
    const preset = PRESETS.find(p => p.role_route === roleRoute);
    if (preset) {
      localStorage.setItem("icdf_session", JSON.stringify(preset));
      setSession(preset);
      setGlobalModeOverride(false);
      window.location.href = `/workspaces/${preset.role_route}`;
    }
  };

  const isAuthPage = pathname === "/auth";

  if (isAuthPage) {
    return <div className="bg-[#081122] min-h-screen text-white">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#081122] text-[#f0f6fc] flex flex-col cyber-grid">
      {/* Telemetry Header */}
      <header className="h-16 bg-[#0a1428]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-gradient-to-tr from-primary to-secondary rounded-lg flex items-center justify-center font-bold text-black text-lg shadow-[0_0_15px_rgba(0,229,255,0.4)] cursor-pointer" onClick={() => window.location.href = "/"}>
            <Orbit className="h-5 w-5 text-black" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-secondary bg-clip-text text-transparent cursor-pointer" onClick={() => window.location.href = "/"}>
              ICDF 4.0
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">
              {pathname.startsWith("/workspaces/") && session && !globalModeOverride ? `${session.role} OS Environment` : "Global Command OS"}
            </p>
          </div>
        </div>

        {/* Dynamic Tenant and Profile Switchers */}
        <div className="flex items-center gap-3">
          {/* Tenant Selector */}
          <div className="flex items-center gap-2 bg-[#060c18] border border-white/5 px-3 py-1.5 rounded-lg text-xs font-semibold">
            <Building className="h-3.5 w-3.5 text-secondary" />
            <select 
              value={selectedTenant}
              onChange={(e) => {
                setSelectedTenant(e.target.value);
                localStorage.setItem("icdf_tenant", e.target.value);
              }}
              className="bg-transparent text-white focus:outline-none cursor-pointer pr-4 font-mono text-[11px]"
            >
              {tenants.map(t => (
                <option key={t.id} value={t.id} className="bg-[#0a1428] text-white">{t.name}</option>
              ))}
            </select>
          </div>

          {/* Profile Switcher */}
          {session && (
            <div className="flex items-center gap-2 bg-[#060c18] border border-accent/25 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-[0_0_10px_rgba(0,255,178,0.05)]">
              <UserCheck className="h-3.5 w-3.5 text-accent" />
              <select 
                value={session.role_route}
                onChange={(e) => handleProfileSwitch(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer pr-4 font-mono text-[11px]"
              >
                {PRESETS.map(p => (
                  <option key={p.role_route} value={p.role_route} className="bg-[#0a1428] text-white">
                    {p.role} OS ({p.name})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Global Telemetry Metrics */}
        <div className="hidden xl:flex items-center gap-6 font-mono text-[11px]">
          <div className="flex items-center gap-2 border-r border-white/10 pr-6">
            <span className="text-slate-400">CONFIDENCE:</span>
            <span className={`font-bold text-xs ${telemetry.delivery_confidence > 75 ? "text-accent" : "text-amber-400"}`}>
              {telemetry.delivery_confidence}%
            </span>
          </div>

          <div className="flex items-center gap-2 border-r border-white/10 pr-6">
            <span className="text-slate-400">AI WORKFORCE:</span>
            <span className="text-secondary font-bold text-xs">
              {telemetry.ai_adoption_score}%
            </span>
          </div>

          <div className="flex items-center gap-2 border-r border-white/10 pr-6">
            <span className="text-slate-400">SAVINGS:</span>
            <span className="text-accent font-bold text-xs">
              ${telemetry.total_savings.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">STATUS:</span>
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse"></span>
            <span className="text-white text-xs font-semibold uppercase">{telemetry.application_status}</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {/* Sidebar wrapper with Suspense */}
        <aside className="w-64 bg-[#050c18]/90 border-r border-white/5 flex flex-col justify-between py-6 shrink-0 h-[calc(100vh-64px)] sticky top-16 z-40 backdrop-blur-lg overflow-y-auto">
          <Suspense fallback={<div className="px-6 text-xs font-mono text-slate-500">Loading Navigation...</div>}>
            <SidebarNavigation 
              session={session} 
              globalModeOverride={globalModeOverride} 
              pathname={pathname} 
              setGlobalModeOverride={setGlobalModeOverride} 
            />
          </Suspense>

          {/* Sidebar Session profile info */}
          {session ? (
            <div className="px-4 border-t border-white/5 pt-4 mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-secondary to-primary flex items-center justify-center text-black font-extrabold text-xs">
                  {session.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{session.name}</div>
                  <div className="text-[9px] text-slate-500 truncate font-mono uppercase">{session.designation}</div>
                </div>
              </div>

              <div className="p-2.5 bg-[#060c18] border border-white/5 rounded-lg text-[10px] font-mono space-y-1.5 text-slate-400">
                <div className="flex justify-between">
                  <span>DEPT:</span>
                  <span className="text-white font-bold text-[9px] truncate ml-1">{session.department}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>MODE:</span>
                  <span className={`px-1 rounded-[3px] text-[8px] font-extrabold ${
                    session.mode === "AI" ? "bg-accent/15 text-accent border border-accent/20" :
                    session.mode === "Hybrid" ? "bg-secondary/15 text-secondary border border-secondary/20" :
                    "bg-primary/15 text-primary border border-primary/20"
                  }`}>
                    {session.mode.toUpperCase()}
                  </span>
                </div>
                {session.mode !== "Human" && (
                  <>
                    <div className="flex justify-between">
                      <span>AUTONOMY:</span>
                      <span className="text-white font-bold">{session.autonomy_pct}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ENGINE:</span>
                      <span className="text-white truncate max-w-[70px]">{session.ai_model}</span>
                    </div>
                  </>
                )}
              </div>

              <Link href="/auth" className="flex items-center justify-between text-rose-400 hover:text-rose-300 pt-2 border-t border-white/5 transition-colors text-[10px] font-mono">
                <span>SSO LOGOUT / RESET</span>
                <ShieldAlert className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="px-6 border-t border-white/5 pt-4 text-[11px] text-slate-500 font-mono">
              Loading active session...
            </div>
          )}
        </aside>

        {/* Workspace Main Panel */}
        <main className="flex-1 p-8 overflow-y-auto h-[calc(100vh-64px)] relative">
          {children}
        </main>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// SIDEBAR NAVIGATION SUB-COMPONENT (SUSPENSE SUPPORTED)
// ---------------------------------------------------------------------
function SidebarNavigation({ 
  session, 
  globalModeOverride, 
  pathname, 
  setGlobalModeOverride 
}: { 
  session: ProfilePreset | null; 
  globalModeOverride: boolean; 
  pathname: string;
  setGlobalModeOverride: any;
}) {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "";

  // Core OS navigation list
  const coreNavItems = [
    { name: "Mission Control", path: "/", icon: LayoutDashboard },
    { name: "AI Workforce Center", path: "/workforce", icon: Users },
    { name: "Product Brain", path: "/product", icon: Brain },
    { name: "Execution Center", path: "/execution", icon: Compass },
    { name: "Agent Marketplace", path: "/marketplace", icon: Store },
    { name: "Digital Employees", path: "/agents", icon: Bot },
    { name: "Mission Simulator", path: "/scenarios", icon: TrendingUp },
    { name: "Decision Center", path: "/decisions", icon: CheckSquare },
    { name: "Enterprise Memory", path: "/memory", icon: Search },
    { name: "Release Center", path: "/releases", icon: GitPullRequest },
    { name: "Governance", path: "/governance", icon: ShieldCheck },
    { name: "System Health", path: "/system", icon: Activity },
    { name: "Admin", path: "/admin", icon: Settings }
  ];

  // Resolve Dynamic Sidebar links based on designation (role) and mode
  const getRoleOSNavItems = () => {
    if (!session) return [];
    const roleKey = session.role_route;
    const modeKey = session.mode; // "Human", "Hybrid", "AI"
    const baseRoute = `/workspaces/${roleKey}`;

    const generateLinks = (tabs: string[]) => {
      return tabs.map(tab => {
        const linkPath = tab === "dashboard" ? baseRoute : `${baseRoute}?tab=${tab}`;
        const name = tab
          .split("-")
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        
        return {
          name: tab === "dashboard" ? "OS Dashboard" : name,
          path: linkPath,
          tabValue: tab === "dashboard" ? "" : tab,
          icon: iconMap[tab] || Compass
        };
      });
    };

    // 1. Product Manager
    if (roleKey === "product-manager") {
      return [
        { name: "OS Dashboard", path: baseRoute, tabValue: "", icon: LayoutDashboard },
        { name: "Canvas Workspace", path: "/collaboration/canvas", tabValue: "canvas", icon: Orbit },
        { name: "Story Mapping", path: `${baseRoute}?tab=roadmaps`, tabValue: "roadmaps", icon: Layers },
        { name: "Brainstorm Board", path: `${baseRoute}?tab=backlog`, tabValue: "backlog", icon: FileText },
        { name: "Sprint Planning", path: `${baseRoute}?tab=prd-workspace`, tabValue: "prd-workspace", icon: Sliders }
      ];
    }

    // 2. Business Analyst
    if (roleKey === "business-analyst") {
      return [
        { name: "OS Dashboard", path: baseRoute, tabValue: "", icon: LayoutDashboard },
        { name: "Canvas Workspace", path: "/collaboration/canvas", tabValue: "canvas", icon: Orbit },
        { name: "Process Mapping", path: `${baseRoute}?tab=frd-workspace`, tabValue: "frd-workspace", icon: Layers },
        { name: "Requirement Workshop", path: `${baseRoute}?tab=requirements-hub`, tabValue: "requirements-hub", icon: FileText }
      ];
    }

    // 3. Architect
    if (roleKey === "architect") {
      return [
        { name: "OS Dashboard", path: baseRoute, tabValue: "", icon: LayoutDashboard },
        { name: "Canvas Workspace", path: "/collaboration/canvas", tabValue: "canvas", icon: Orbit },
        { name: "HLD Designer", path: `${baseRoute}?tab=system-designs`, tabValue: "system-designs", icon: Layers },
        { name: "LLD Drafts", path: `${baseRoute}?tab=technical-standards`, tabValue: "technical-standards", icon: FileText }
      ];
    }

    // 4. Product Owner
    if (roleKey === "product-owner") {
      return [
        { name: "OS Dashboard", path: baseRoute, tabValue: "", icon: LayoutDashboard },
        { name: "Canvas Workspace", path: "/collaboration/canvas", tabValue: "canvas", icon: Orbit },
        { name: "Sprint Board", path: `${baseRoute}?tab=sprint-board`, tabValue: "sprint-board", icon: Compass },
        { name: "Backlog Refinement", path: `${baseRoute}?tab=backlog-refinement`, tabValue: "backlog-refinement", icon: FileText }
      ];
    }

    // 5. Dev Lead
    if (roleKey === "dev-lead") {
      return [
        { name: "OS Dashboard", path: baseRoute, tabValue: "", icon: LayoutDashboard },
        { name: "Canvas Workspace", path: "/collaboration/canvas", tabValue: "canvas", icon: Orbit },
        { name: "Team Velocity", path: `${baseRoute}?tab=team-velocity`, tabValue: "team-velocity", icon: TrendingUp },
        { name: "Sprint Tracking", path: `${baseRoute}?tab=sprint-tracking`, tabValue: "sprint-tracking", icon: Compass }
      ];
    }

    // 6. QA Lead / QA
    if (roleKey === "qa") {
      return [
        { name: "OS Dashboard", path: baseRoute, tabValue: "", icon: LayoutDashboard },
        { name: "Canvas Workspace", path: "/collaboration/canvas", tabValue: "canvas", icon: Orbit },
        { name: "Test Cases", path: `${baseRoute}?tab=test-cases`, tabValue: "test-cases", icon: FileText },
        { name: "Defects Feed", path: `${baseRoute}?tab=defects`, tabValue: "defects", icon: AlertTriangle }
      ];
    }

    // 7. Executive / CEO
    if (roleKey === "executive" || roleKey === "ceo") {
      return [
        { name: "OS Dashboard", path: baseRoute, tabValue: "", icon: LayoutDashboard },
        { name: "Canvas Workspace", path: "/collaboration/canvas", tabValue: "canvas", icon: Orbit },
        { name: "Portfolio", path: `${baseRoute}?tab=portfolio`, tabValue: "portfolio", icon: Layers },
        { name: "Strategic Initiatives", path: `${baseRoute}?tab=strategic-initiatives`, tabValue: "strategic-initiatives", icon: Compass }
      ];
    }

    // Developer OS (Hidden canvas)
    if (roleKey === "developer") {
      return generateLinks(["dashboard", "my-work", "sprint-board", "code-assistant", "pull-requests"]);
    }

    // DevOps OS (Hidden canvas)
    if (roleKey === "devops") {
      return generateLinks(["dashboard", "deployments", "pipelines", "infrastructure", "monitoring"]);
    }

    // Governance & Admin fallback (Hidden canvas)
    return generateLinks(["dashboard", "approvals", "system-health"]);
  };

  const isWorkspacePath = pathname.startsWith("/workspaces/");
  const showRoleSidebar = isWorkspacePath && !globalModeOverride;
  const sidebarItems = showRoleSidebar ? getRoleOSNavItems() : coreNavItems.map(item => ({ ...item, tabValue: "global" }));

  return (
    <div className="px-3 space-y-4">
      {/* If in role workspace, show toggle back to Core OS */}
      {isWorkspacePath && (
        <div>
          <button
            onClick={() => setGlobalModeOverride(!globalModeOverride)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-white/5 border border-white/10 hover:border-secondary hover:text-secondary rounded-lg text-[10px] font-mono font-bold transition-all text-slate-300 cursor-pointer"
          >
            {globalModeOverride ? (
              <>
                <UserCheck className="h-3.5 w-3.5 text-secondary" />
                ENTER ROLE WORKSPACE
              </>
            ) : (
              <>
                <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
                SWITCH TO CORE OS
              </>
            )}
          </button>
        </div>
      )}

      <div>
        <p className="text-[10px] text-slate-500 font-bold px-3 mb-2 tracking-wider uppercase font-mono">
          {showRoleSidebar && session ? `${session.role} OS NAVIGATION` : "CORE SYSTEM NAVIGATION"}
        </p>
        <nav className="space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            // Custom tab checking logic for active highlight
            const isItemActive = showRoleSidebar 
              ? (item.tabValue === "" && currentTab === "") || (item.tabValue === currentTab)
              : pathname === item.path;

            return (
              <Link
                key={item.name}
                href={item.path}
                className={`flex items-center gap-3 px-3 py-1.5 rounded-lg text-sm font-medium transition-all group relative ${
                  isItemActive 
                    ? "bg-gradient-to-r from-primary/10 to-transparent border-l-2 border-secondary text-secondary font-semibold"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.02] border-l-2 border-transparent"
                }`}
              >
                <Icon className={`h-[18px] w-[18px] transition-colors ${isItemActive ? "text-secondary" : "text-slate-400 group-hover:text-white"}`} />
                <span className="truncate">{item.name}</span>
                {isItemActive && (
                  <span className="absolute right-3 h-1.5 w-1.5 rounded-full bg-secondary shadow-[0_0_8px_#00e5ff]"></span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
