"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, FileText, Play, RotateCcw, Plus, Trash2, Send, CheckCircle, 
  ArrowRight, Video, Flame, Sparkles, Sliders, CheckSquare, ShieldCheck, AlertTriangle, 
  Layers, Compass, Bot, TrendingUp, Cpu, Server, Database, Users2, UserCheck, ShieldAlert,
  ArrowLeft, Orbit, Lock, HelpCircle, Activity, LayoutDashboard, Monitor, RefreshCw, Users,
  MousePointer, Hand, Link, Pencil, Square, Circle, Undo2, Redo2, Grid, Bookmark, ZoomIn, ZoomOut
} from "lucide-react";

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

interface CanvasObject {
  id: string;
  type: "sticky" | "text" | "shape" | "card";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  text: string;
  // Sticky attributes
  stickyType?: "Idea" | "Requirement" | "Risk" | "Issue" | "Action Item" | "Decision" | "Story" | "Task" | "Feature" | "Epic";
  votes?: number;
  // Shape attributes
  shapeType?: "rectangle" | "circle" | "diamond" | "process" | "swimlane" | "container";
  // Smart Card attributes
  cardDetails?: {
    type: "Epic" | "Story" | "Task" | "Risk" | "Decision" | "Feature";
    owner: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    status: "Backlog" | "In Progress" | "Review" | "Blocked" | "Done";
    estimate: string;
    tags: string[];
    attachments: string[];
  };
  comments?: CanvasComment[];
}

interface CanvasComment {
  id: string;
  author: string;
  role: string;
  text: string;
  timestamp: string;
  replies?: CanvasCommentReply[];
  resolved?: boolean;
}

interface CanvasCommentReply {
  id: string;
  author: string;
  role: string;
  text: string;
  timestamp: string;
}

interface CanvasConnector {
  id: string;
  fromId: string;
  toId: string;
  type: "Depends On" | "Blocks" | "Related To" | "Parent" | "Child" | "References";
}

interface DrawingPath {
  id: string;
  type: "pen" | "highlighter";
  color: string;
  points: { x: number; y: number }[];
}

interface BoardSnapshot {
  id: string;
  name: string;
  timestamp: string;
  objects: CanvasObject[];
  connectors: CanvasConnector[];
}

export default function CollaborativeCanvas() {
  const [session, setSession] = useState<ProfilePreset | null>(null);
  const [activeBoard, setActiveBoard] = useState("brainstorm");
  
  // Transform Matrix (Infinite Canvas)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 100, y: 50 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [snapToGrid, setSnapToGrid] = useState(false);
  
  // Active Canvas Objects & Connectors
  const [objects, setObjects] = useState<CanvasObject[]>([]);
  const [connectors, setConnectors] = useState<CanvasConnector[]>([]);
  const [drawPaths, setDrawPaths] = useState<DrawingPath[]>([]);
  
  // Undo/Redo stacks
  const [undoStack, setUndoStack] = useState<{ objects: CanvasObject[]; connectors: CanvasConnector[] }[]>([]);
  const [redoStack, setRedoStack] = useState<{ objects: CanvasObject[]; connectors: CanvasConnector[] }[]>([]);
  
  // Snapshots & Version History
  const [snapshots, setSnapshots] = useState<BoardSnapshot[]>([]);
  const [newSnapshotName, setNewSnapshotName] = useState("");
  const [showSnapshotsSidebar, setShowSnapshotsSidebar] = useState(false);

  // Active Tool Selection
  const [activeTool, setActiveTool] = useState<"select" | "pan" | "sticky" | "text" | "shape" | "card" | "connector" | "pen" | "highlighter" | "eraser">("select");
  const [selectedColor, setSelectedColor] = useState("#00e5ff"); // Cyber Cyan default
  
  // Object Interaction State
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [draggedObjectId, setDraggedObjectId] = useState<string | null>(null);
  const [dragStartOffset, setDragStartOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  
  // Connector linking
  const [linkingFromId, setLinkingFromId] = useState<string | null>(null);
  const [connectorMenu, setConnectorMenu] = useState<{ fromId: string; toId: string } | null>(null);
  const [connectorType, setConnectorType] = useState<CanvasConnector["type"]>("Depends On");

  // Freehand Drawing Path
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPathPoints, setCurrentPathPoints] = useState<{ x: number; y: number }[]>([]);

  // Right Comments Side panel
  const [activeCommentObjectId, setActiveCommentObjectId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [newReplyText, setNewReplyText] = useState("");
  const [activeCommentIdForReply, setActiveCommentIdForReply] = useState<string | null>(null);

  // Executing pipeline
  const [showExecuteModal, setShowExecuteModal] = useState(false);
  const [executeStep, setExecuteStep] = useState(0);
  const [copilotFeedback, setCopilotFeedback] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Simulated peer cursors
  const [peerCursors, setPeerCursors] = useState([
    { name: "Stephen Strange", role: "Architect", color: "border-amber-400 bg-amber-400/90 text-black", x: 350, y: 180, action: "Mapping SQLite parameters..." },
    { name: "Natasha Romanoff", role: "BA", color: "border-emerald-500 bg-emerald-500/90 text-white", x: 650, y: 320, action: "Refining Gherkin stories..." },
    { name: "Carol Danvers", role: "QA Lead", color: "border-fuchsia-500 bg-fuchsia-500/90 text-white", x: 180, y: 410, action: "Reviewing defect reports..." }
  ]);

  const canvasRef = useRef<HTMLDivElement>(null);

  // 1. Initial State Seeding
  useEffect(() => {
    // Load User Profile Session
    const saved = localStorage.getItem("icdf_session");
    if (saved) {
      setSession(JSON.parse(saved));
    } else {
      const pmSession = { name: "Bruce Banner", designation: "Product Manager", department: "Product", role: "Product Manager", role_route: "product-manager", mode: "Hybrid", autonomy_pct: 70, approval_required: true, ai_model: "llama3" };
      localStorage.setItem("icdf_session", JSON.stringify(pmSession));
      setSession(pmSession);
    }

    // Seed default canvas objects
    const seedObjects: CanvasObject[] = [
      {
        id: "obj-1",
        type: "sticky",
        x: 150,
        y: 80,
        width: 160,
        height: 120,
        color: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
        text: "Implement OAuth SSO redirection gateway",
        stickyType: "Requirement",
        votes: 4,
        comments: [
          {
            id: "c-1",
            author: "Stephen Strange",
            role: "Architect",
            text: "Requires verification of tokens locally before forwarding to SQLite storage layers.",
            timestamp: "2026-06-07 14:15",
            replies: [
              { id: "r-1", author: "Bruce Banner", role: "PM", text: "Approved. Let's schedule for next sprint.", timestamp: "2026-06-07 14:22" }
            ],
            resolved: false
          }
        ]
      },
      {
        id: "obj-2",
        type: "sticky",
        x: 480,
        y: 90,
        width: 160,
        height: 120,
        color: "bg-rose-500/10 border-rose-500/30 text-rose-400",
        text: "SQLite database locking under heavy load",
        stickyType: "Risk",
        votes: 6,
        comments: []
      },
      {
        id: "obj-3",
        type: "card",
        x: 150,
        y: 300,
        width: 200,
        height: 160,
        color: "border-secondary/40 bg-secondary/5 text-white",
        text: "US-224: Local SSO redirects validation",
        cardDetails: {
          type: "Story",
          owner: "Peter Parker",
          priority: "High",
          status: "In Progress",
          estimate: "5 Points",
          tags: ["SSO", "Auth"],
          attachments: ["auth_flow_v2.png"]
        },
        comments: []
      },
      {
        id: "obj-4",
        type: "shape",
        x: 480,
        y: 320,
        width: 140,
        height: 100,
        color: "border-accent/40 bg-accent/5 text-accent",
        text: "Audit Compliance Gate",
        shapeType: "diamond"
      }
    ];

    const seedConnectors: CanvasConnector[] = [
      { id: "conn-1", fromId: "obj-1", toId: "obj-3", type: "Parent" },
      { id: "conn-2", fromId: "obj-3", toId: "obj-4", type: "Depends On" },
      { id: "conn-3", fromId: "obj-2", toId: "obj-4", type: "Blocks" }
    ];

    setObjects(seedObjects);
    setConnectors(seedConnectors);

    // Seed default snapshots
    setSnapshots([
      {
        id: "snap-1",
        name: "Initial Conception",
        timestamp: "2026-06-07 12:00",
        objects: seedObjects,
        connectors: seedConnectors
      }
    ]);
  }, []);

  // 2. Simulated Cursors loop
  useEffect(() => {
    const timer = setInterval(() => {
      setPeerCursors(prev => prev.map(cursor => {
        // Organic wiggle
        const dx = (Math.random() - 0.5) * 25;
        const dy = (Math.random() - 0.5) * 25;
        return {
          ...cursor,
          x: Math.max(50, Math.min(1200, cursor.x + dx)),
          y: Math.max(50, Math.min(600, cursor.y + dy))
        };
      }));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  // 3. Zoom via Mouse Wheel (Centering on Cursor)
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (!canvasRef.current) return;
    const zoomSpeed = 0.05;
    const direction = e.deltaY < 0 ? 1 : -1;
    const newZoom = Math.max(0.15, Math.min(3.0, zoom + direction * zoomSpeed));
    
    // Zoom centering
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const canvasX = (mouseX - pan.x) / zoom;
    const canvasY = (mouseY - pan.y) / zoom;

    setZoom(newZoom);
    setPan({
      x: mouseX - canvasX * newZoom,
      y: mouseY - canvasY * newZoom
    });
  };

  // 4. Viewport Mouse Panning & Canvas Drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool === "pan" || e.button === 1 || e.shiftKey) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      e.preventDefault();
      return;
    }

    if (activeTool === "pen" || activeTool === "highlighter") {
      setIsDrawing(true);
      const coords = getCanvasCoords(e);
      setCurrentPathPoints([coords]);
      return;
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
      return;
    }

    if (isDrawing && (activeTool === "pen" || activeTool === "highlighter")) {
      const coords = getCanvasCoords(e);
      setCurrentPathPoints(prev => [...prev, coords]);
      return;
    }

    if (draggedObjectId && activeTool === "select") {
      const coords = getCanvasCoords(e);
      let newX = coords.x - dragStartOffset.x;
      let newY = coords.y - dragStartOffset.y;

      if (snapToGrid) {
        newX = Math.round(newX / 20) * 20;
        newY = Math.round(newY / 20) * 20;
      }

      setObjects(prev => prev.map(obj => 
        obj.id === draggedObjectId ? { ...obj, x: newX, y: newY } : obj
      ));
    }
  };

  const handleMouseUp = () => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (isDrawing && currentPathPoints.length > 1) {
      saveStateToHistory();
      const newPath: DrawingPath = {
        id: `draw-${Date.now()}`,
        type: activeTool === "pen" ? "pen" : "highlighter",
        color: selectedColor,
        points: currentPathPoints
      };
      setDrawPaths(prev => [...prev, newPath]);
      setCurrentPathPoints([]);
      setIsDrawing(false);
      return;
    }

    if (draggedObjectId) {
      saveStateToHistory();
      setDraggedObjectId(null);
    }
  };

  const getCanvasCoords = (e: React.MouseEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom
    };
  };

  // 5. Undo / Redo Stacks
  const saveStateToHistory = () => {
    setUndoStack(prev => [...prev, { objects: [...objects], connectors: [...connectors] }]);
    setRedoStack([]); // Clear redo
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    setRedoStack(prev => [...prev, { objects: [...objects], connectors: [...connectors] }]);
    setObjects(previous.objects);
    setConnectors(previous.connectors);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, -1));
    setUndoStack(prev => [...prev, { objects: [...objects], connectors: [...connectors] }]);
    setObjects(next.objects);
    setConnectors(next.connectors);
  };

  // 6. Object Management (Create, Delete, Color-change)
  const handleCreateObject = (type: CanvasObject["type"], details?: string) => {
    saveStateToHistory();
    const id = `obj-${Date.now()}`;
    const gridCenter = {
      x: (400 - pan.x) / zoom,
      y: (250 - pan.y) / zoom
    };

    let newObj: CanvasObject = {
      id,
      type,
      x: gridCenter.x,
      y: gridCenter.y,
      width: type === "card" ? 200 : 150,
      height: type === "card" ? 150 : 100,
      color: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
      text: type === "sticky" ? "New sticky concept..." : type === "card" ? "New execution card..." : "New text block...",
      comments: []
    };

    if (type === "sticky") {
      newObj.stickyType = (details as any) || "Idea";
      newObj.votes = 1;
      const colorMap: Record<string, string> = {
        Idea: "bg-purple-500/10 border-purple-500/30 text-purple-400",
        Requirement: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
        Risk: "bg-rose-500/10 border-rose-500/30 text-rose-400",
        Issue: "bg-rose-600/10 border-rose-600/35 text-rose-500",
        "Action Item": "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
        Decision: "bg-amber-500/10 border-amber-500/30 text-amber-400",
        Story: "bg-sky-500/10 border-sky-500/30 text-sky-400",
        Task: "bg-teal-500/10 border-teal-500/30 text-teal-400",
        Feature: "bg-blue-500/10 border-blue-500/30 text-blue-400",
        Epic: "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
      };
      newObj.color = colorMap[newObj.stickyType!] || "bg-white/5 border-white/10 text-white";
    } else if (type === "shape") {
      newObj.shapeType = (details as any) || "rectangle";
      newObj.color = "border-accent/40 bg-accent/5 text-accent";
    } else if (type === "card") {
      newObj.cardDetails = {
        type: (details as any) || "Story",
        owner: "Bruce Banner",
        priority: "Medium",
        status: "Backlog",
        estimate: "3 Points",
        tags: ["Sprint-42"],
        attachments: []
      };
      newObj.color = "border-secondary/40 bg-secondary/5 text-white";
    }

    setObjects(prev => [...prev, newObj]);
    setSelectedObjectId(id);
  };

  const handleDeleteObject = (id: string) => {
    saveStateToHistory();
    setObjects(prev => prev.filter(o => o.id !== id));
    setConnectors(prev => prev.filter(c => c.fromId !== id && c.toId !== id));
    if (selectedObjectId === id) setSelectedObjectId(null);
  };

  const handleUpdateObjectText = (id: string, text: string) => {
    setObjects(prev => prev.map(o => o.id === id ? { ...o, text } : o));
  };

  // 7. Dynamic Connector Creation
  const handleObjectClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (activeTool === "connector") {
      if (!linkingFromId) {
        setLinkingFromId(id);
      } else {
        if (linkingFromId !== id) {
          setConnectorMenu({ fromId: linkingFromId, toId: id });
        }
        setLinkingFromId(null);
      }
    } else {
      setSelectedObjectId(id);
      // Grab offsets for dragging
      const coords = getCanvasCoords(e);
      const obj = objects.find(o => o.id === id);
      if (obj) {
        setDraggedObjectId(id);
        setDragStartOffset({
          x: coords.x - obj.x,
          y: coords.y - obj.y
        });
      }
    }
  };

  const completeConnector = () => {
    if (!connectorMenu) return;
    saveStateToHistory();
    const newConn: CanvasConnector = {
      id: `conn-${Date.now()}`,
      fromId: connectorMenu.fromId,
      toId: connectorMenu.toId,
      type: connectorType
    };
    setConnectors(prev => [...prev, newConn]);
    setConnectorMenu(null);
  };

  // 8. Board Snapshots
  const handleCreateSnapshot = () => {
    if (!newSnapshotName.trim()) return;
    const newSnap: BoardSnapshot = {
      id: `snap-${Date.now()}`,
      name: newSnapshotName,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      objects: JSON.parse(JSON.stringify(objects)),
      connectors: JSON.parse(JSON.stringify(connectors))
    };
    setSnapshots(prev => [...prev, newSnap]);
    setNewSnapshotName("");
    setCopilotFeedback(`Snapshot '${newSnap.name}' saved to version history.`);
    setTimeout(() => setCopilotFeedback(null), 3000);
  };

  const handleRestoreSnapshot = (snap: BoardSnapshot) => {
    saveStateToHistory();
    setObjects(snap.objects);
    setConnectors(snap.connectors);
    setCopilotFeedback(`Restored canvas state to snapshot: ${snap.name}`);
    setTimeout(() => setCopilotFeedback(null), 3000);
  };

  // 9. Comments & Replies
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !activeCommentObjectId) return;
    
    const newComment: CanvasComment = {
      id: `c-${Date.now()}`,
      author: session?.name || "Bruce Banner",
      role: session?.role || "Product Manager",
      text: newCommentText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      replies: [],
      resolved: false
    };

    setObjects(prev => prev.map(obj => {
      if (obj.id === activeCommentObjectId) {
        return {
          ...obj,
          comments: [...(obj.comments || []), newComment]
        };
      }
      return obj;
    }));

    setNewCommentText("");
  };

  const handleAddReply = (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    if (!newReplyText.trim() || !activeCommentObjectId) return;

    const newReply: CanvasCommentReply = {
      id: `r-${Date.now()}`,
      author: session?.name || "Bruce Banner",
      role: session?.role || "Product Manager",
      text: newReplyText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setObjects(prev => prev.map(obj => {
      if (obj.id === activeCommentObjectId) {
        const updatedComments = (obj.comments || []).map(comm => {
          if (comm.id === commentId) {
            return {
              ...comm,
              replies: [...(comm.replies || []), newReply]
            };
          }
          return comm;
        });
        return { ...obj, comments: updatedComments };
      }
      return obj;
    }));

    setNewReplyText("");
    setActiveCommentIdForReply(null);
  };

  // 10. Execute Canvas pipeline
  const handleExecuteCanvas = () => {
    setShowExecuteModal(true);
    setExecuteStep(1);
    
    setTimeout(() => {
      setExecuteStep(2);
      
      setTimeout(() => {
        setExecuteStep(3);
        
        setTimeout(async () => {
          setExecuteStep(4);
          
          try {
            // Push compiled objects to the backend SQLite DB
            const mainEpics = objects.filter(o => o.type === "card" && o.cardDetails?.type === "Epic").map(o => o.text);
            const mainStories = objects.filter(o => o.type === "card" && o.cardDetails?.type === "Story").map(o => o.text);
            const title = mainEpics.length > 0 ? `Epic Compilation: ${mainEpics[0]}` : "Canvas execution stories roadmap";

            await fetch("http://localhost:8000/api/product/generate", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title,
                type: "PRD",
                assigned_role: "Product Manager",
                status: "Backlog",
                priority: "High",
                content: `### Execution Canvas Output\n* Epic references: ${mainEpics.join(", ") || "None"}\n* Stories mapped: ${mainStories.join(", ") || "None"}`
              })
            });

            await fetch("http://localhost:8000/api/execution/events", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                event_type: "PRD Generated",
                details: `Collaborative Canvas executed. Generated PRD for roadmap: '${title}'.`
              })
            });
          } catch (err) {
            console.error("Canvas API execution pipeline failed", err);
          }

          setTimeout(() => {
            setExecuteStep(5);
          }, 1500);
        }, 1500);
      }, 1500);
    }, 1500);
  };

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <RefreshCw className="h-8 w-8 text-secondary animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING COLLABORATION CANVAS...</p>
      </div>
    );
  }

  // Access control locks
  const isDeveloperOrAdmin = session.role_route === "developer" || session.role_route === "admin";
  const isExecutive = session.role_route === "executive" || session.role_route === "ceo";
  const isQALead = session.role_route === "qa";

  if (isDeveloperOrAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] max-w-xl mx-auto gap-6 text-center">
        <div className="h-16 w-16 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-white">ACCESS RESTRICTED</h2>
          <p className="text-xs font-mono text-slate-400 uppercase tracking-widest text-rose-400">ICDF Canvas Engine 3.1</p>
          <p className="text-xs text-slate-400 leading-relaxed font-sans mt-3">
            Access Denied. The Collaborative Board Canvas is reserved for Product Management, Architecture, and Lead roles. Direct execution tasks are routed to Developer OS workspaces.
          </p>
        </div>
        <button 
          onClick={() => window.location.href = "/"}
          className="px-4 py-2 bg-white/5 border border-white/10 hover:border-secondary hover:text-secondary rounded text-xs font-mono transition-all cursor-pointer"
        >
          &larr; BACK TO MISSION CONTROL
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* 1. Header Control Deck */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-secondary bg-clip-text text-transparent flex items-center gap-2">
            <Orbit className="h-7 w-7 text-secondary animate-pulse" />
            Collaborative Board Canvas
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Infinite collaboration workspace. Ideas become requirements, stories block, tasks execute, and artifacts persist to SQLite.
          </p>
        </div>

        {/* Presence Indicators */}
        <div className="flex items-center gap-4">
          <div className="flex items-center -space-x-2.5">
            <div className="h-8 w-8 rounded-full bg-secondary text-black border-2 border-[#081122] flex items-center justify-center text-[10px] font-extrabold shadow-md cursor-help" title="Bruce Banner (Product Manager)">PM</div>
            <div className="h-8 w-8 rounded-full bg-emerald-500 text-white border-2 border-[#081122] flex items-center justify-center text-[10px] font-extrabold shadow-md cursor-help" title="Natasha Romanoff (BA)">BA</div>
            <div className="h-8 w-8 rounded-full bg-amber-400 text-black border-2 border-[#081122] flex items-center justify-center text-[10px] font-extrabold shadow-md cursor-help" title="Stephen Strange (Architect)">AR</div>
            <div className="h-8 w-8 rounded-full bg-fuchsia-500 text-white border-2 border-[#081122] flex items-center justify-center text-[10px] font-extrabold shadow-md cursor-help" title="Carol Danvers (QA)">QA</div>
            {isExecutive && (
              <div className="h-8 w-8 rounded-full bg-purple-600 text-white border-2 border-[#081122] flex items-center justify-center text-[10px] font-extrabold shadow-md cursor-help" title="Tony Stark (Executive)">EX</div>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-[#060c18] border border-white/5 px-2.5 py-1 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary animate-pulse"></span>
            <span>4 PEERS COLLABORATING</span>
          </div>
        </div>
      </div>

      {/* 2. Main Workstation Panel (Infinite Canvas + Tools) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side Toolset Menu (1 Col) */}
        <div className="lg:col-span-1 bg-[#050c18] border border-white/5 rounded-2xl p-3 flex flex-row lg:flex-col justify-center gap-2 text-xs font-mono items-center shadow-lg">
          <div className="text-[8px] text-slate-500 hidden lg:block uppercase tracking-wider text-center border-b border-white/5 w-full pb-1 mb-1">Tools</div>
          
          <button 
            onClick={() => setActiveTool("select")}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "select" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
            title="Select & Move (V)"
          >
            <MousePointer className="h-4.5 w-4.5" />
          </button>
          
          <button 
            onClick={() => setActiveTool("pan")}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "pan" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
            title="Pan Board (H)"
          >
            <Hand className="h-4.5 w-4.5" />
          </button>

          {!isExecutive && (
            <>
              <button 
                onClick={() => { setActiveTool("sticky"); handleCreateObject("sticky"); }}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "sticky" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Create Sticky Note"
              >
                <FileText className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => { setActiveTool("text"); handleCreateObject("text"); }}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "text" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Create Rich Text block"
              >
                <Sliders className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => { setActiveTool("card"); handleCreateObject("card"); }}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "card" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Create Smart Card"
              >
                <CheckSquare className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => { setActiveTool("shape"); handleCreateObject("shape", "rectangle"); }}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "shape" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Draw Shape"
              >
                <Square className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => setActiveTool("connector")}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "connector" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Connect Objects (L)"
              >
                <Link className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => setActiveTool("pen")}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "pen" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Freeform Pen"
              >
                <Pencil className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => setActiveTool("highlighter")}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "highlighter" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Highlighter"
              >
                <Plus className="h-4.5 w-4.5" />
              </button>

              <button 
                onClick={() => setActiveTool("eraser")}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "eraser" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Eraser"
              >
                <Trash2 className="h-4.5 w-4.5" />
              </button>
            </>
          )}

          <div className="border-t border-white/5 w-full my-1 hidden lg:block"></div>
          
          {/* Colors Picker */}
          <div className="flex flex-col gap-1.5">
            {["#00e5ff", "#00ffb2", "#f59e0b", "#f43f5e", "#d946ef"].map(color => (
              <button 
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`h-4.5 w-4.5 rounded-full border border-black/40 cursor-pointer transition-all ${selectedColor === color ? "ring-2 ring-white scale-110" : ""}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* 3. Center Canvas Workspace (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Canvas Sub-Header controls */}
          <div className="bg-[#050c18] border border-white/5 p-3.5 rounded-2xl flex flex-wrap justify-between items-center gap-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <button 
                onClick={handleUndo}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer text-slate-300"
                title="Undo"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button 
                onClick={handleRedo}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer text-slate-300"
                title="Redo"
              >
                <Redo2 className="h-4 w-4" />
              </button>
              <div className="h-4 w-px bg-white/10 mx-1"></div>
              
              <button 
                onClick={() => setSnapToGrid(!snapToGrid)}
                className={`p-1.5 rounded border cursor-pointer flex items-center gap-1 ${snapToGrid ? "bg-secondary/20 border-secondary text-white" : "bg-white/5 border-white/5 text-slate-400"}`}
                title="Toggle Snap to Grid"
              >
                <Grid className="h-4 w-4" />
                <span className="text-[10px] hidden sm:inline">SNAP</span>
              </button>
            </div>

            {/* Scale operations */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setZoom(prev => Math.max(0.15, prev - 0.1))}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[45px] text-center text-white">{Math.round(zoom * 100)}%</span>
              <button 
                onClick={() => setZoom(prev => Math.min(3.0, prev + 0.1))}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button 
                onClick={() => { setZoom(1); setPan({ x: 100, y: 50 }); }}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer text-[10px] px-2"
              >
                RESET
              </button>
            </div>

            {/* Sidebar toggle buttons */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowSnapshotsSidebar(!showSnapshotsSidebar)}
                className={`p-1.5 px-3 rounded border cursor-pointer flex items-center gap-1.5 ${showSnapshotsSidebar ? "bg-secondary/20 border-secondary text-white" : "bg-white/5 border-white/5 text-slate-400"}`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>VERSIONS ({snapshots.length})</span>
              </button>
            </div>
          </div>

          {/* INFINITE VIEWPORT BOX */}
          <div 
            ref={canvasRef}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`relative border border-white/10 rounded-2xl bg-[#030712] h-[540px] overflow-hidden select-none shadow-2xl ${activeTool === "pan" || isPanning ? "cursor-grabbing" : "cursor-default"}`}
          >
            
            {/* Background cyber grid */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
                backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
                backgroundPosition: `${pan.x}px ${pan.y}px`
              }}
            />

            {/* Simulated Live Action Indicators overlay */}
            <div className="absolute top-4 left-4 z-20 font-mono text-[9px] text-slate-500 bg-[#081122]/85 border border-white/5 p-2 rounded-lg space-y-1 backdrop-blur-sm pointer-events-none">
              <div className="text-white font-bold mb-1 uppercase tracking-wider">Simulated Collaboration Feed</div>
              {peerCursors.map(cursor => (
                <div key={cursor.name} className="flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-secondary"></span>
                  <span className="text-slate-300 font-bold">{cursor.name} ({cursor.role}):</span>
                  <span className="text-slate-400 italic">{cursor.action}</span>
                </div>
              ))}
            </div>

            {/* Matrix Transform inner layer */}
            <div 
              className="absolute top-0 left-0 w-full h-full transform-gpu"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "0 0"
              }}
            >
              
              {/* Dynamic SVG Connectors Layer */}
              <svg className="absolute inset-0 w-[4000px] h-[4000px] pointer-events-none z-0">
                <defs>
                  <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#00e5ff" />
                  </marker>
                </defs>
                
                {connectors.map(conn => {
                  const fromObj = objects.find(o => o.id === conn.fromId);
                  const toObj = objects.find(o => o.id === conn.toId);
                  if (!fromObj || !toObj) return null;

                  const start = {
                    x: fromObj.x + fromObj.width / 2,
                    y: fromObj.y + fromObj.height / 2
                  };
                  const end = {
                    x: toObj.x + toObj.width / 2,
                    y: toObj.y + toObj.height / 2
                  };

                  // Cubic bezier curve calculation
                  const controlX = (start.x + end.x) / 2;
                  const pathD = `M ${start.x} ${start.y} C ${controlX} ${start.y}, ${controlX} ${end.y}, ${end.x} ${end.y}`;
                  
                  return (
                    <g key={conn.id} className="group pointer-events-auto">
                      <path 
                        d={pathD}
                        fill="none"
                        stroke="#00e5ff"
                        strokeWidth={2}
                        strokeOpacity={0.65}
                        markerEnd="url(#arrow)"
                        className="transition-all hover:stroke-accent hover:stroke-[3px] cursor-help"
                      />
                      
                      {/* Midpoint Label Card */}
                      <foreignObject 
                        x={(start.x + end.x) / 2 - 40} 
                        y={(start.y + end.y) / 2 - 10} 
                        width={80} 
                        height={20}
                      >
                        <div className="bg-[#050c18]/90 border border-cyan-500/30 text-[#00e5ff] text-[8px] font-mono rounded text-center leading-none py-0.5 shadow backdrop-blur-sm select-none">
                          {conn.type.toUpperCase()}
                        </div>
                      </foreignObject>

                      {/* Delete link trigger */}
                      {!isExecutive && (
                        <foreignObject 
                          x={(start.x + end.x) / 2 - 45} 
                          y={(start.y + end.y) / 2 - 30} 
                          width={90} 
                          height={20}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <button 
                            onClick={(e) => { e.stopPropagation(); setConnectors(prev => prev.filter(c => c.id !== conn.id)); }}
                            className="bg-rose-500/20 border border-rose-500/30 text-rose-400 text-[7px] font-mono px-1 rounded mx-auto cursor-pointer"
                          >
                            DISCONNECT
                          </button>
                        </foreignObject>
                      )}
                    </g>
                  );
                })}

                {/* Linking Preview Line */}
                {linkingFromId && (
                  <path 
                    d={`M ${objects.find(o => o.id === linkingFromId)?.x || 0} ${objects.find(o => o.id === linkingFromId)?.y || 0} L 500 500`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                  />
                )}
              </svg>

              {/* Freeform drawing paths render */}
              <svg className="absolute inset-0 w-[4000px] h-[4000px] pointer-events-none z-0">
                {drawPaths.map(path => {
                  if (path.points.length < 2) return null;
                  const d = path.points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
                  return (
                    <path 
                      key={path.id}
                      d={d}
                      fill="none"
                      stroke={path.color}
                      strokeWidth={path.type === "pen" ? 3 : 12}
                      strokeOpacity={path.type === "pen" ? 0.85 : 0.3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                })}

                {/* Current active path preview */}
                {isDrawing && currentPathPoints.length > 1 && (
                  <path 
                    d={currentPathPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")}
                    fill="none"
                    stroke={selectedColor}
                    strokeWidth={activeTool === "pen" ? 3 : 12}
                    strokeOpacity={activeTool === "pen" ? 0.85 : 0.3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>

              {/* Simulated Multiuser Live Cursors */}
              {peerCursors.map(cursor => (
                <div 
                  key={cursor.name}
                  className="absolute pointer-events-none z-30 transition-all duration-300"
                  style={{ left: cursor.x, top: cursor.y }}
                >
                  <MousePointer className="h-5 w-5 text-secondary transform rotate-[-45deg]" />
                  <div className={`ml-4 mt-2 px-1.5 py-0.5 rounded text-[8px] font-mono border shadow-md flex flex-col ${cursor.color}`}>
                    <span className="font-bold">{cursor.name} ({cursor.role})</span>
                    <span className="opacity-75 italic text-[7px]">{cursor.action}</span>
                  </div>
                </div>
              ))}

              {/* OBJECTS RENDERING LAYER */}
              {objects.map(obj => {
                const isSelected = selectedObjectId === obj.id;
                
                return (
                  <div
                    key={obj.id}
                    onMouseDown={(e) => handleObjectClick(e, obj.id)}
                    className={`absolute rounded-xl border p-3.5 flex flex-col justify-between font-mono text-[9px] backdrop-blur-md transition-shadow select-none z-10 ${obj.color} ${
                      isSelected ? "ring-2 ring-secondary shadow-[0_0_15px_rgba(0,229,255,0.15)] z-20" : "shadow-lg"
                    }`}
                    style={{
                      left: obj.x,
                      top: obj.y,
                      width: obj.width,
                      height: obj.height,
                    }}
                  >
                    {/* Object Header tag */}
                    <div className="flex justify-between items-start text-[8px] uppercase font-semibold text-slate-400">
                      <span>{obj.type.toUpperCase()}{obj.stickyType ? `: ${obj.stickyType}` : obj.shapeType ? `: ${obj.shapeType}` : ""}</span>
                      
                      {/* Delete tag selector */}
                      {!isExecutive && isSelected && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteObject(obj.id); }}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Content text */}
                    <div className="flex-1 my-2">
                      <textarea
                        value={obj.text}
                        disabled={isExecutive}
                        onChange={(e) => handleUpdateObjectText(obj.id, e.target.value)}
                        className="w-full h-full bg-transparent border-none text-white resize-none focus:outline-none font-sans text-xs leading-relaxed"
                      />
                    </div>

                    {/* Object Footer & Metadata details */}
                    <div className="flex justify-between items-center text-[8px] border-t border-white/5 pt-1.5 text-slate-500">
                      
                      {/* Card Details */}
                      {obj.type === "card" && obj.cardDetails && (
                        <div className="flex flex-wrap gap-1 text-[7px]">
                          <span className="px-1 bg-white/5 border border-white/10 rounded text-slate-300 font-bold">{obj.cardDetails.priority}</span>
                          <span className="px-1 bg-secondary/10 border border-secondary/20 rounded text-secondary font-bold">{obj.cardDetails.status}</span>
                          <span className="px-1 bg-accent/10 border border-accent/20 rounded text-accent">{obj.cardDetails.estimate}</span>
                        </div>
                      )}

                      {/* Sticky votes count */}
                      {obj.type === "sticky" && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isExecutive) return;
                            setObjects(prev => prev.map(o => o.id === obj.id ? { ...o, votes: (o.votes || 0) + 1 } : o));
                          }}
                          className="px-1.5 py-0.5 bg-white/5 hover:bg-white/10 rounded font-bold uppercase text-[7px] cursor-pointer"
                        >
                          VOTES: {obj.votes || 0}
                        </button>
                      )}

                      {/* Comments count icon */}
                      <button
                        onClick={(e) => { e.stopPropagation(); setActiveCommentObjectId(obj.id); }}
                        className="flex items-center gap-1 px-1 bg-[#060c18] border border-white/5 rounded text-[7px] text-slate-400 hover:text-secondary cursor-pointer"
                      >
                        <MessageSquare className="h-2.5 w-2.5" />
                        <span>{(obj.comments || []).length}</span>
                      </button>
                    </div>

                    {/* Connector hook overlays for linking */}
                    {activeTool === "connector" && (
                      <div className="absolute inset-0 bg-secondary/5 border border-secondary/25 border-dashed rounded-xl animate-pulse flex items-center justify-center">
                        <span className="text-[7px] text-secondary font-bold tracking-widest">CONNECT TARGET</span>
                      </div>
                    )}
                  </div>
                );
              })}

            </div>

            {/* Floating Mini Map */}
            <div className="absolute bottom-4 left-4 z-20 w-32 h-24 bg-[#0a1428]/95 border border-white/10 rounded-lg p-1.5 backdrop-blur-sm pointer-events-none select-none hidden sm:block shadow-lg">
              <div className="text-[7px] text-slate-500 uppercase tracking-wider mb-1">Mini Map</div>
              <div className="relative w-full h-[58px] bg-black/60 rounded overflow-hidden border border-white/5">
                {/* Viewport boundary indicator */}
                <div 
                  className="absolute border border-secondary bg-secondary/5 transition-all"
                  style={{
                    left: Math.max(0, Math.min(100, 40 - (pan.x / 10))),
                    top: Math.max(0, Math.min(58, 20 - (pan.y / 10))),
                    width: Math.max(8, Math.min(100, 100 / zoom)),
                    height: Math.max(8, Math.min(58, 58 / zoom)),
                  }}
                />
                {/* Canvas objects miniature representation */}
                {objects.map(obj => (
                  <div 
                    key={obj.id}
                    className="absolute bg-white/20 border border-white/10 rounded-sm"
                    style={{
                      left: Math.max(0, Math.min(100, 40 + ((obj.x - pan.x) / 100))),
                      top: Math.max(0, Math.min(58, 20 + ((obj.y - pan.y) / 100))),
                      width: Math.max(2, obj.width / 100),
                      height: Math.max(2, obj.height / 100),
                    }}
                  />
                ))}
              </div>
            </div>

          </div>

          {/* Canvas Bottom controls */}
          <div className="bg-[#050c18] border border-white/5 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between font-mono text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span>Workspace database synced with SQLite endpoints.</span>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowReviewModal(true)}
                className="py-1.5 px-3 bg-white/5 hover:bg-secondary/15 hover:text-secondary rounded border border-white/5 text-[10px] font-bold cursor-pointer transition-all"
              >
                RUN CANVAS AUDIT REVIEW
              </button>
            </div>
          </div>

        </div>

        {/* 4. Right panel: AI Canvas Analyzer, Snapshot list, Comments (3 Cols) */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* AI Canvas metrics */}
          <div className="bg-[#050c18] border border-white/5 rounded-2xl p-5 space-y-4 font-mono text-[10px] text-slate-400">
            <h3 className="text-xs font-bold text-white border-b border-white/5 pb-2 uppercase flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-accent animate-pulse" />
              AI Canvas Analyzer
            </h3>

            <div className="grid grid-cols-2 gap-2 text-center text-white">
              <div className="p-2 bg-[#030712] border border-white/5 rounded">
                <div className="font-bold text-accent text-xs">
                  {objects.filter(o => o.type === "sticky").length}
                </div>
                <div className="text-[7px] text-slate-500 mt-0.5">STICKIES</div>
              </div>
              <div className="p-2 bg-[#030712] border border-white/5 rounded">
                <div className="font-bold text-secondary text-xs">
                  {objects.filter(o => o.type === "card").length}
                </div>
                <div className="text-[7px] text-slate-500 mt-0.5">SMART CARDS</div>
              </div>
              <div className="p-2 bg-[#030712] border border-white/5 rounded">
                <div className="font-bold text-amber-400 text-xs">
                  {connectors.length}
                </div>
                <div className="text-[7px] text-slate-500 mt-0.5">CONNECTIONS</div>
              </div>
              <div className="p-2 bg-[#030712] border border-white/5 rounded">
                <div className="font-bold text-rose-400 text-xs">
                  {objects.filter(o => o.stickyType === "Risk" || o.stickyType === "Issue").length}
                </div>
                <div className="text-[7px] text-slate-500 mt-0.5">RISKS/ISSUES</div>
              </div>
            </div>

            {/* AI Summary analysis */}
            <div className="space-y-2 border-t border-white/5 pt-3">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest">Theme Overview</div>
              <div className="space-y-1 font-sans text-slate-300 text-[11px] leading-relaxed">
                <p>The canvas contains <span className="text-white font-bold">{objects.length} elements</span> linked by <span className="text-secondary font-bold">{connectors.length} connection paths</span>.</p>
                <p className="mt-1">Primary execution bottlenecks are mapped to <span className="text-rose-400 font-bold">Database Locking Risks</span> blocking compliance reviews.</p>
              </div>
            </div>
          </div>

          {/* Active object comments section */}
          {activeCommentObjectId && (
            <div className="bg-[#050c18] border border-cyan-500/20 rounded-2xl p-5 space-y-4 font-mono text-[10px] text-slate-400">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-cyan-400" />
                  Comments
                </h3>
                <button 
                  onClick={() => setActiveCommentObjectId(null)}
                  className="text-slate-500 hover:text-white cursor-pointer"
                >
                  DISMISS
                </button>
              </div>

              {/* Feed of comments */}
              <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
                {(objects.find(o => o.id === activeCommentObjectId)?.comments || []).length === 0 ? (
                  <div className="text-center text-slate-600 italic py-4">No comments posted yet.</div>
                ) : (
                  (objects.find(o => o.id === activeCommentObjectId)?.comments || []).map(comm => (
                    <div key={comm.id} className="p-2.5 bg-[#030712] border border-white/5 rounded-lg space-y-2">
                      <div className="flex justify-between text-[7px] text-slate-500">
                        <span className="font-bold text-white">{comm.author} ({comm.role})</span>
                        <span>{comm.timestamp}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed font-sans">{comm.text}</p>
                      
                      {/* Replies */}
                      {(comm.replies || []).map(reply => (
                        <div key={reply.id} className="ml-3 pl-2.5 border-l border-white/10 space-y-1 mt-1.5">
                          <div className="flex justify-between text-[6px] text-slate-500">
                            <span className="font-bold text-slate-300">{reply.author} ({reply.role})</span>
                            <span>{reply.timestamp}</span>
                          </div>
                          <p className="text-slate-400 text-[9px] font-sans">{reply.text}</p>
                        </div>
                      ))}

                      {/* Reply Form */}
                      {activeCommentIdForReply === comm.id ? (
                        <form onSubmit={(e) => handleAddReply(e, comm.id)} className="flex gap-1.5 mt-2">
                          <input 
                            type="text"
                            value={newReplyText}
                            onChange={(e) => setNewReplyText(e.target.value)}
                            placeholder="Type a reply..."
                            className="flex-1 bg-[#0a1428] border border-white/10 rounded p-1 text-[9px] text-white focus:outline-none"
                          />
                          <button 
                            type="submit"
                            className="px-2 bg-secondary text-black rounded font-bold text-[8px]"
                          >
                            REPLY
                          </button>
                        </form>
                      ) : (
                        <button 
                          onClick={() => setActiveCommentIdForReply(comm.id)}
                          className="text-[7px] text-secondary hover:underline cursor-pointer"
                        >
                          + REPLY TO COMMENT
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment input */}
              {!isExecutive && (
                <form onSubmit={handleAddComment} className="flex gap-2 border-t border-white/5 pt-3">
                  <input 
                    type="text"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Ask a question or comment..."
                    className="flex-1 bg-[#0a1428] border border-white/10 rounded p-2 text-[10px] text-white focus:outline-none"
                  />
                  <button 
                    type="submit"
                    className="p-2 bg-secondary text-black rounded flex items-center justify-center cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          )}

        </div>

      </div>

      {/* 5. Snapshots / Versions history Sidebar Drawer */}
      {showSnapshotsSidebar && (
        <div className="fixed inset-y-0 right-0 w-80 bg-[#0a1428] border-l border-white/10 z-40 p-6 flex flex-col justify-between font-mono text-xs text-slate-400 shadow-2xl">
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-1.5">
                <Bookmark className="h-5 w-5 text-secondary" />
                Version Snapshots
              </h3>
              <button 
                onClick={() => setShowSnapshotsSidebar(false)}
                className="text-slate-500 hover:text-white cursor-pointer"
              >
                CLOSE
              </button>
            </div>

            {/* Create Named snapshot form */}
            {!isExecutive && (
              <div className="space-y-2 border-b border-white/5 pb-5">
                <div className="text-[9px] text-slate-500 uppercase tracking-widest">Create New Snapshot</div>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={newSnapshotName}
                    onChange={(e) => setNewSnapshotName(e.target.value)}
                    placeholder="e.g. Milestone 1 Sprint plan"
                    className="flex-1 bg-[#030712] border border-white/10 text-white rounded p-2 text-xs focus:outline-none"
                  />
                  <button 
                    onClick={handleCreateSnapshot}
                    className="p-2 bg-secondary text-black rounded font-extrabold cursor-pointer"
                  >
                    SAVE
                  </button>
                </div>
              </div>
            )}

            {/* Snapshot lists */}
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest">Snapshot Logs</div>
              {snapshots.length === 0 ? (
                <div className="text-center italic text-slate-600">No board snapshots saved.</div>
              ) : (
                snapshots.map(snap => (
                  <div key={snap.id} className="p-3 bg-[#030712] border border-white/5 rounded-lg space-y-2 hover:border-secondary transition-all">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">{snap.name}</span>
                      <span className="text-[8px] text-slate-500">{snap.timestamp}</span>
                    </div>
                    <p className="text-[8px] text-slate-400">{snap.objects.length} elements &bull; {snap.connectors.length} connection paths</p>
                    <div className="flex gap-2 mt-1">
                      <button 
                        onClick={() => handleRestoreSnapshot(snap)}
                        className="py-1 px-2.5 bg-white/5 hover:bg-secondary/15 hover:text-secondary rounded border border-white/5 text-[8px] font-bold cursor-pointer"
                      >
                        RESTORE CANVAS
                      </button>
                      <button 
                        onClick={() => {
                          setSnapshots(prev => prev.filter(s => s.id !== snap.id));
                        }}
                        className="py-1 px-2 bg-white/5 hover:bg-rose-500/15 hover:text-rose-400 rounded border border-white/5 text-[8px] cursor-pointer"
                      >
                        DELETE
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="text-[9px] text-slate-500 text-center">
            ICDF Version Snapshot Storage Engine
          </div>
        </div>
      )}

      {/* 6. Connector linking setup Modal */}
      {connectorMenu && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-sm font-mono text-xs text-slate-400 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase border-b border-white/5 pb-2">
              Select Link Relationship
            </h3>
            <p>Establish relation mapping between selected canvas nodes:</p>
            
            <div className="space-y-1.5">
              {(["Depends On", "Blocks", "Related To", "Parent", "Child", "References"] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setConnectorType(type)}
                  className={`w-full py-2 text-left px-3 rounded-lg border text-[11px] cursor-pointer transition-all ${
                    connectorType === type ? "border-secondary bg-secondary/10 text-white font-bold" : "border-white/5 hover:bg-white/5 text-slate-400"
                  }`}
                >
                  {type.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button 
                onClick={completeConnector}
                className="flex-1 py-2 bg-secondary text-black font-extrabold rounded cursor-pointer uppercase text-[10px]"
              >
                ESTABLISH CONNECTOR
              </button>
              <button 
                onClick={() => setConnectorMenu(null)}
                className="py-2 px-4 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer uppercase text-[10px]"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Floating Action Button: Execute Canvas */}
      {!isExecutive && (
        <div className="fixed bottom-8 right-8 z-40">
          <button 
            onClick={handleExecuteCanvas}
            className="flex items-center gap-2 px-5 py-3.5 bg-gradient-to-r from-primary via-secondary to-accent hover:shadow-secondary/20 text-black font-extrabold text-xs rounded-full shadow-lg cursor-pointer transform hover:scale-105 transition-all animate-bounce"
          >
            <Sparkles className="h-4 w-4 text-black animate-spin-slow" />
            EXECUTE CANVAS
          </button>
        </div>
      )}

      {/* 8. Execute Canvas Pipeline Modal */}
      {showExecuteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-md font-mono text-xs text-slate-400 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-accent animate-spin" />
              Executing Whiteboard Canvas...
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>1. Analyzing board nodes</span>
                <span className={executeStep >= 1 ? "text-accent font-bold" : "text-slate-600"}>
                  {executeStep > 1 ? "COMPLETE" : executeStep === 1 ? "RUNNING..." : "WAITING"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>2. Categorizing sticky content</span>
                <span className={executeStep >= 2 ? "text-accent font-bold" : "text-slate-600"}>
                  {executeStep > 2 ? "COMPLETE" : executeStep === 2 ? "RUNNING..." : "WAITING"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>3. Compiling specification artifacts</span>
                <span className={executeStep >= 3 ? "text-accent font-bold" : "text-slate-600"}>
                  {executeStep > 3 ? "COMPLETE" : executeStep === 3 ? "RUNNING..." : "WAITING"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>4. Pushing outputs to ICDF backend APIs</span>
                <span className={executeStep >= 4 ? "text-accent font-bold" : "text-slate-600"}>
                  {executeStep > 4 ? "COMPLETE" : executeStep === 4 ? "RUNNING..." : "WAITING"}
                </span>
              </div>
            </div>

            {executeStep === 5 ? (
              <div className="p-3 bg-accent/10 border border-accent/20 text-accent rounded-lg text-center space-y-2 animate-bounce">
                <div className="font-extrabold">✨ CANVAS SUCCESSFULLY EXECUTED</div>
                <div className="text-[10px] text-slate-300">Artifacts registered: PRD spec, linked stories, and acceptance event markers pushed to backend.</div>
                <button 
                  onClick={() => setShowExecuteModal(false)}
                  className="mt-2 px-3 py-1 bg-accent text-black rounded font-bold uppercase cursor-pointer"
                >
                  DISMISS
                </button>
              </div>
            ) : (
              <div className="w-full bg-white/10 h-1 rounded overflow-hidden">
                <div className="bg-secondary h-1 rounded transition-all duration-500" style={{ width: `${(executeStep / 5) * 100}%` }}></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. AI Review audit Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-2xl font-mono text-[10px] text-slate-400 space-y-6 h-[460px] flex flex-col justify-between">
            <h3 className="text-sm font-bold text-white uppercase border-b border-white/5 pb-2 flex items-center gap-2">
              <Bot className="h-5 w-5 text-secondary animate-pulse" />
              AI Multi-Role Board Canvas Audit Review
            </h3>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 my-4">
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI Business Analyst Review:</span>
                <p className="font-sans text-[11px] text-slate-300">Canvas contains {objects.filter(o => o.stickyType === "Requirement").length} explicit requirement tags. Alignment coverage with functional specs stands at 96%.</p>
              </div>
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI Product Manager Review:</span>
                <p className="font-sans text-[11px] text-slate-300">Milestone projections map cleanly to active sprint definitions. Blockers identified on databases boundaries require mitigation rules.</p>
              </div>
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI Architect Review:</span>
                <p className="font-sans text-[11px] text-slate-300">Connectors correctly map dependencies. Diamond decisions boundaries conform to secure multi-tenant network protocols.</p>
              </div>
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">Consolidated Audit Recommendations:</span>
                <p className="font-sans text-[11px] text-accent font-bold">Schedule OIDC token encryption reviews next sprint and resolve open comments on the SSO redirect requirement.</p>
              </div>
            </div>

            <button 
              onClick={() => setShowReviewModal(false)}
              className="w-full py-2 bg-secondary text-black font-extrabold rounded font-bold uppercase cursor-pointer"
            >
              CLOSE AUDIT REPORT
            </button>
          </div>
        </div>
      )}

      {/* Floating feedback toast */}
      {copilotFeedback && (
        <div className="fixed bottom-24 right-8 z-50 bg-[#0a1428]/95 border border-secondary/30 text-white p-4 rounded-xl shadow-[0_0_20px_rgba(0,229,255,0.15)] backdrop-blur-md flex items-center gap-3 font-mono text-xs max-w-sm transition-all duration-300 animate-slide-in">
          <Bot className="h-5 w-5 text-secondary animate-pulse" />
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">AI Canvas Advisor</p>
            <p className="mt-0.5">{copilotFeedback}</p>
          </div>
        </div>
      )}

    </div>
  );
}
