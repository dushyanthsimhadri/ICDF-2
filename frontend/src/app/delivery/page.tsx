"use client";

import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Rocket, 
  Car, 
  Bike, 
  CheckCircle2, 
  Hammer, 
  Navigation,
  RefreshCw,
  AlertTriangle,
  HelpCircle,
  Clock,
  Gauge
} from "lucide-react";

interface DeliveryStatus {
  velocity: number;
  stage: string;
  eta_days: number;
  delivery_confidence: number;
  blockers_count: number;
  avg_risk: number;
}

export default function DeliveryCommandCenter() {
  const [status, setStatus] = useState<DeliveryStatus>({
    velocity: 86,
    stage: "Bike",
    eta_days: 17,
    delivery_confidence: 84.5,
    blockers_count: 1,
    avg_risk: 42.5
  });
  const [loading, setLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/delivery/status");
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      }
    } catch (err) {
      console.log("Failed to fetch delivery status", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 6000);
    return () => clearInterval(interval);
  }, []);

  const stages = [
    { name: "Construction", icon: Hammer },
    { name: "Cycle", icon: HelpCircle }, // Simple standard cycle/pedestrian
    { name: "Bike", icon: Bike },
    { name: "Car", icon: Car },
    { name: "Rocket", icon: Rocket },
    { name: "Completed", icon: CheckCircle2 }
  ];

  const currentStageIndex = stages.findIndex(s => s.name.toLowerCase() === status.stage.toLowerCase());

  // Determine active icon for progress indicator
  const renderVehicleIcon = () => {
    switch (status.stage.toLowerCase()) {
      case "construction": return <Hammer className="h-8 w-8 text-slate-400 animate-bounce" />;
      case "cycle": return <Navigation className="h-8 w-8 text-primary animate-pulse" />;
      case "bike": return <Bike className="h-8 w-8 text-secondary animate-pulse" />;
      case "car": return <Car className="h-8 w-8 text-secondary animate-bounce" />;
      case "rocket": return <Rocket className="h-8 w-8 text-accent animate-pulse" />;
      default: return <CheckCircle2 className="h-8 w-8 text-accent" />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CALIBRATING DELIVERY ROAD...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Delivery Command Center
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time pipeline tracking. Your organization's aggregate velocity determines the speed of delivery.
          </p>
        </div>
      </div>

      {/* Main Telemetry Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Current Velocity</span>
          <div className="flex items-center gap-3 mt-2">
            <Gauge className="h-6 w-6 text-secondary" />
            <span className="text-2xl font-bold text-white">{status.velocity} <span className="text-xs text-slate-400 font-mono">PTS</span></span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Estimated Milestone ETA</span>
          <div className="flex items-center gap-3 mt-2">
            <Clock className="h-6 w-6 text-accent" />
            <span className="text-2xl font-bold text-white">{status.eta_days} <span className="text-xs text-slate-400 font-mono">DAYS</span></span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Delivery Confidence</span>
          <div className="flex items-center gap-3 mt-2">
            <span className="h-2.5 w-2.5 rounded-full bg-accent animate-pulse"></span>
            <span className="text-2xl font-bold text-white">{status.delivery_confidence}%</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-xl border border-white/5">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Active Blockers</span>
          <div className="flex items-center gap-3 mt-2">
            <AlertTriangle className={`h-6 w-6 ${status.blockers_count > 0 ? "text-rose-400 animate-pulse" : "text-slate-500"}`} />
            <span className="text-2xl font-bold text-white">{status.blockers_count} <span className="text-xs text-slate-400 font-mono">ACTIVE</span></span>
          </div>
        </div>
      </div>

      {/* The Animated Delivery Road SVG/HTML Container */}
      <div className="glass-card p-8 rounded-xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 h-48 w-48 bg-secondary/5 rounded-full blur-3xl pointer-events-none"></div>
        <h3 className="text-lg font-bold text-white mb-6">Delivery Road Visualization</h3>

        {/* The Track */}
        <div className="relative pt-12 pb-16">
          {/* Connecting Line */}
          <div className="absolute top-20 left-[5%] right-[5%] h-1 bg-white/5 rounded-full">
            <div 
              className="h-1 bg-gradient-to-r from-primary via-secondary to-accent rounded-full transition-all duration-1000"
              style={{ width: `${(currentStageIndex / (stages.length - 1)) * 100}%` }}
            ></div>
          </div>

          {/* Floating Vehicle on Line */}
          <div 
            className="absolute top-[52px] -ml-4 transition-all duration-1000 ease-out z-10"
            style={{ left: `calc(5% + (${currentStageIndex} / ${stages.length - 1}) * 90%)` }}
          >
            <div className="h-12 w-12 rounded-full bg-black border border-secondary flex items-center justify-center shadow-[0_0_15px_#00e5ff] bg-slate-900">
              {renderVehicleIcon()}
            </div>
            {/* Speed trails */}
            <div className="flex gap-0.5 justify-center mt-1">
              <span className="h-1 w-2 bg-secondary/30 rounded animate-pulse"></span>
              <span className="h-1 w-3 bg-secondary/40 rounded animate-pulse"></span>
              <span className="h-1 w-1 bg-secondary/20 rounded animate-pulse"></span>
            </div>
          </div>

          {/* Stages nodes */}
          <div className="flex justify-between items-center px-[5%] relative z-0">
            {stages.map((stage, idx) => {
              const StageIcon = stage.icon;
              const isPast = idx < currentStageIndex;
              const isActive = idx === currentStageIndex;
              return (
                <div key={stage.name} className="flex flex-col items-center">
                  <div className={`h-10 w-10 rounded-full border flex items-center justify-center transition-all ${
                    isActive 
                      ? "bg-secondary text-black border-secondary font-bold shadow-[0_0_12px_#00e5ff] scale-110" 
                      : isPast 
                      ? "bg-accent/15 border-accent text-accent" 
                      : "bg-[#060c18] border-white/10 text-slate-500"
                  }`}>
                    <StageIcon className="h-4.5 w-4.5" />
                  </div>
                  <span className={`text-[10px] font-mono mt-3 tracking-wider ${isActive ? "text-secondary font-bold" : "text-slate-400"}`}>
                    {stage.name.toUpperCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dependency Map Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-4">Pipeline Risks</h3>
          <div className="space-y-3">
            <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-lg flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-rose-400">DevOps State Blocked</h4>
                <p className="text-xs text-slate-400 mt-1">
                  The DevOps Hybrid gate requires manual validation for docker image config.
                </p>
              </div>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-lg flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-white">Quality gates are active</h4>
                <p className="text-xs text-slate-400 mt-1">
                  All 14 unit test pipelines completed with 99.1% execution rate.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Milestone Breakdown</h3>
            <p className="text-xs text-slate-400">
              Below are the critical path milestones determined by current velocity settings.
            </p>
          </div>
          <div className="space-y-3 mt-4">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Construction Target:</span>
              <span className="text-white">COMPLETED (100%)</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Cycle Target:</span>
              <span className="text-white">COMPLETED (100%)</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Bike Target:</span>
              <span className="text-accent">IN PROGRESS (84%)</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Car / Rocket Stage Target:</span>
              <span className="text-slate-500">PENDING (Velocity dependent)</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
