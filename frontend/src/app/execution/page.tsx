"use client";

import React, { useState, useEffect } from "react";
import { 
  Layers, 
  Activity, 
  RefreshCw, 
  CheckCircle, 
  Plus, 
  Loader2,
  FileText,
  Code2,
  Settings,
  HelpCircle,
  Play
} from "lucide-react";

interface ExecutionEvent {
  id: number;
  event_type: string;
  details: string;
  timestamp: string;
}

export default function ExecutionCenter() {
  const [events, setEvents] = useState<ExecutionEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);

  const fetchEvents = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/execution/events");
      if (res.ok) {
        setEvents(await res.json());
      }
    } catch (err) {
      console.log("Failed to fetch execution events", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const triggerMockEvent = async () => {
    setTriggering(true);
    // Generate a random execution event
    const eventTypes = ["Code Generated", "Testing Complete", "Deployment Complete", "Story Approved"];
    const detailsMap: Record<string, string> = {
      "Code Generated": "AI Developer completed patch refactoring for middleware schema validation.",
      "Testing Complete": "AI QA Lead completed validation suite with 100% assertions passed.",
      "Deployment Complete": "AI DevOps successfully deployed container image v4.0.0 to staging cluster.",
      "Story Approved": "AI Product Manager approved dynamic mode swap requirements configuration."
    };
    const randType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const randDetails = detailsMap[randType];

    try {
      const res = await fetch("http://localhost:8000/api/execution/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_type: randType,
          details: randDetails
        })
      });
      if (res.ok) {
        const newEvent = await res.json();
        setEvents(prev => [newEvent, ...prev]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTriggering(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING EXECUTION EVENT STREAM...</p>
      </div>
    );
  }

  const getEventIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "code generated": return <Code2 className="h-4.5 w-4.5 text-secondary" />;
      case "prd generated": case "requirement created": return <FileText className="h-4.5 w-4.5 text-primary" />;
      case "testing complete": return <CheckCircle className="h-4.5 w-4.5 text-accent" />;
      default: return <Activity className="h-4.5 w-4.5 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
            Execution Center
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time live execution event stream. Every step of the delivery pipeline mapped as chronological triggers.
          </p>
        </div>

        <button
          onClick={triggerMockEvent}
          disabled={triggering}
          className="flex items-center gap-2 py-2 px-5 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded-lg hover:shadow-secondary/20 shadow-lg cursor-pointer transition-all disabled:opacity-50"
        >
          {triggering ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-black" />
          ) : (
            <Play className="h-3.5 w-3.5 text-black fill-black" />
          )}
          SIMULATE EXECUTION EVENT
        </button>
      </div>

      {/* Main event feed */}
      <div className="glass-card p-6 rounded-xl border border-white/5 relative">
        <div className="absolute top-0 right-0 h-48 w-48 bg-secondary/5 rounded-full blur-3xl pointer-events-none"></div>
        <h3 className="text-lg font-bold text-white mb-6">Execution telemetry Event Stream</h3>

        <div className="relative border-l border-white/5 ml-4 pl-6 space-y-6">
          {events.map((ev) => (
            <div key={ev.id} className="relative font-sans text-xs">
              {/* Floating dot icon */}
              <div className="absolute -left-[35px] top-0.5 h-8.5 w-8.5 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center shadow-lg">
                {getEventIcon(ev.event_type)}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-slate-500">
                  <span className="font-bold text-slate-300 uppercase tracking-widest">{ev.event_type}</span>
                  <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="p-3 bg-white/[0.02] border border-white/5 hover:border-secondary/20 rounded-lg text-slate-300 leading-relaxed max-w-3xl transition-all">
                  {ev.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
