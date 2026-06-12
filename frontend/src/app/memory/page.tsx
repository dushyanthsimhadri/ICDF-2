"use client";

import React, { useState, useEffect } from "react";
import { 
  Search, 
  Database, 
  Sparkles, 
  HelpCircle, 
  Loader2, 
  Clock, 
  ShieldCheck,
  Building,
  Tag
} from "lucide-react";

interface MemoryResult {
  type: string;
  title: string;
  detail: string;
  ai_summary: string;
}

export default function EnterpriseMemory() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MemoryResult[]>([]);
  const [searching, setSearching] = useState(false);

  const presetQueries = [
    "Why was SQLite selected?",
    "Show biometric design requirements",
    "Who approved Release v4.1-beta?"
  ];

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setQuery(searchQuery);
    setSearching(true);
    
    try {
      const res = await fetch(`http://localhost:8000/api/memory/search?q=${encodeURIComponent(searchQuery)}`);
      if (res.ok) {
        const data = await res.json();
        // Add artificial delay for high-tech scanning effect
        setTimeout(() => {
          setResults(data);
          setSearching(false);
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      setSearching(false);
    }
  };

  const getCategoryColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "decision": return "text-secondary border-secondary/20 bg-secondary/5";
      case "prd": return "text-accent border-accent/20 bg-accent/5";
      case "meeting": return "text-primary border-primary/20 bg-primary/5";
      default: return "text-slate-400 border-white/10 bg-white/5";
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent">
          Enterprise Memory
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Semantic neural search across historical organizational assets including meetings, requirements, releases, and developer commits.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="glass-card p-6 rounded-xl border border-white/5 space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); handleSearch(query); }} className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search decisions, PRDs, meetings... (e.g. SQLite)"
            className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg py-3.5 pl-12 pr-24 text-sm focus:border-secondary focus:outline-none placeholder-slate-500 font-sans"
          />
          <Search className="h-5 w-5 text-slate-500 absolute left-4 top-4" />
          
          <button
            type="submit"
            disabled={searching || !query.trim()}
            className="absolute right-2.5 top-2.5 px-5 py-1.5 bg-gradient-to-r from-primary to-secondary text-black font-extrabold text-xs rounded hover:shadow-secondary/20 shadow-md cursor-pointer transition-all disabled:opacity-50"
          >
            {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "SEARCH"}
          </button>
        </form>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
          <span className="text-slate-500 uppercase">SUGGESTED QUERIES:</span>
          {presetQueries.map((q) => (
            <button
              key={q}
              onClick={() => handleSearch(q)}
              className="px-2.5 py-1 bg-white/5 hover:bg-secondary/10 border border-white/5 hover:border-secondary/20 text-slate-300 rounded cursor-pointer transition-all"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      <div className="space-y-4">
        {searching ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="h-8 w-8 text-secondary animate-spin" />
            <p className="text-xs font-mono text-slate-500">SCANNING VECTOR MEMORY CHANNELS...</p>
          </div>
        ) : results.length > 0 ? (
          results.map((res, idx) => (
            <div key={idx} className="glass-card p-6 rounded-xl border border-white/5 space-y-3 font-sans animate-pulse-slow">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className={`px-2 py-0.5 rounded text-[8px] font-mono border uppercase ${getCategoryColor(res.type)}`}>
                  {res.type}
                </span>
                <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5" /> STARK_DB_NODE_3
                </span>
              </div>

              <h3 className="text-sm font-bold text-white leading-snug">{res.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{res.detail}</p>

              {res.ai_summary && (
                <div className="p-3 bg-white/[0.01] border border-white/5 rounded-lg flex gap-2.5 text-[10px] font-mono">
                  <Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <span className="text-accent font-bold uppercase block text-[8px] tracking-wider mb-0.5">Semantic AI insight</span>
                    <p className="text-slate-400 leading-relaxed">{res.ai_summary}</p>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          query && (
            <div className="text-center py-12 text-slate-500 font-mono text-xs">
              No index matched. Try selecting one of the suggested queries.
            </div>
          )
        )}
      </div>

    </div>
  );
}
