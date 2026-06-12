"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, FileText, Play, RotateCcw, Plus, Trash2, Send, CheckCircle, 
  ArrowRight, Video, Flame, Sparkles, Sliders, CheckSquare, ShieldCheck, AlertTriangle, 
  Layers, Compass, Bot, TrendingUp, Cpu, Server, Database, Users2, UserCheck, ShieldAlert,
  ArrowLeft, Orbit, Lock, HelpCircle, Activity, LayoutDashboard, Monitor, RefreshCw, Users,
  MousePointer, Hand, Link, Pencil, Square, Circle, Undo2, Redo2, Grid, Bookmark, ZoomIn, ZoomOut,
  FolderPlus, Save, Mic, Upload, FileCode, Check, Award, Eye, Calendar, HardDrive, Shield, AlertCircle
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
  stickyType?: string;
  votes?: number;
  shapeType?: string;
  cardDetails?: {
    type: string;
    owner: string;
    priority: string;
    status: string;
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
  type: string;
}

interface BoardRecord {
  id: number;
  name: string;
  template: string;
  created_at: string;
}

interface BoardReview {
  ba: string;
  pm: string;
  architect: string;
  qa: string;
  executive: string;
}

export default function CollaborativeCanvasWorkspace() {
  const [session, setSession] = useState<ProfilePreset | null>(null);
  
  const isExecutive = session ? (session.role_route === "executive" || session.role_route === "ceo") : false;
  const isQALead = session ? (session.role_route === "qa") : false;
  const isDeveloperOrAdmin = session ? (session.role_route === "developer" || session.role_route === "admin") : false;
  
  // Board List & Loader
  const [boards, setBoards] = useState<BoardRecord[]>([]);
  const [activeBoard, setActiveBoard] = useState<BoardRecord | null>(null);
  const [newBoardName, setNewBoardName] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("Brainstorm Board");

  // Transform Matrix (Infinite Canvas)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 100, y: 50 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [snapToGrid, setSnapToGrid] = useState(false);
  
  // Active Canvas Objects & Connectors
  const [objects, setObjects] = useState<CanvasObject[]>([]);
  const [connectors, setConnectors] = useState<CanvasConnector[]>([]);
  
  // Undo/Redo stacks (local session only)
  const [undoStack, setUndoStack] = useState<{ objects: CanvasObject[]; connectors: CanvasConnector[] }[]>([]);
  const [redoStack, setRedoStack] = useState<{ objects: CanvasObject[]; connectors: CanvasConnector[] }[]>([]);
  
  // Active Tool Selection
  const [activeTool, setActiveTool] = useState<"select" | "pan" | "sticky" | "text" | "shape" | "card" | "connector" | "pen" | "eraser">("select");
  const [selectedColor, setSelectedColor] = useState("#00e5ff"); // Cyber Cyan default
  
  // Object Interaction State
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [draggedObjectId, setDraggedObjectId] = useState<string | null>(null);
  const [dragStartOffset, setDragStartOffset] = useState({ x: 0, y: 0 });
  
  // Connector linking
  const [linkingFromId, setLinkingFromId] = useState<string | null>(null);
  const [connectorMenu, setConnectorMenu] = useState<{ fromId: string; toId: string } | null>(null);
  const [connectorType, setConnectorType] = useState("Depends On");

  // Right Comments panel
  const [activeCommentObjectId, setActiveCommentObjectId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [newReplyText, setNewReplyText] = useState("");
  const [activeCommentIdForReply, setActiveCommentIdForReply] = useState<string | null>(null);

  // Syncing status
  const [syncStatus, setSyncStatus] = useState("Database Synced");
  const [copilotFeedback, setCopilotFeedback] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showExecuteModal, setShowExecuteModal] = useState(false);
  const [executeStep, setExecuteStep] = useState(0);

  // Canvas 4.0 Advanced Features States
  const [isWarRoom, setIsWarRoom] = useState(false);
  const [layoutMode, setLayoutMode] = useState<"free" | "story-mapping" | "customer-journey">("free");
  const [isRiskHeatmap, setIsRiskHeatmap] = useState(false);
  const [isDependencyVisualizer, setIsDependencyVisualizer] = useState(false);
  
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [voiceInput, setVoiceInput] = useState("");
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  
  const [showMeetingDrawer, setShowMeetingDrawer] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState("SSO Session Alignment Talk");
  const [meetingTranscript, setMeetingTranscript] = useState("Stephen suggested localized token checks in cookie sessions. Bruce noted database hijack risks if token rotation fails. Natasha decided short-lived JWTs are best.");
  
  const [showTimelineReplay, setShowTimelineReplay] = useState(false);
  const [timelineIndex, setTimelineIndex] = useState(100);
  const [savedSnapshots, setSavedSnapshots] = useState<{ id: string; name: string; timestamp: string; objects: CanvasObject[] }[]>([]);
  
  const [showWikiDrawer, setShowWikiDrawer] = useState(false);
  const [wikiContent, setWikiContent] = useState("");
  
  const [showBoardChat, setShowBoardChat] = useState(false);
  const [boardChatMessage, setBoardChatMessage] = useState("");
  const [boardChatHistory, setBoardChatHistory] = useState<{ sender: "user" | "copilot"; text: string }[]>([
    { sender: "copilot", text: "Greetings operator. I am synced with your active canvas. Ask me to highlight risks, draft stories, or summarize decisions." }
  ]);

  const [multiRoleReview, setMultiRoleReview] = useState<BoardReview | null>(null);
  
  // Simulated peer cursors
  const [peerCursors, setPeerCursors] = useState([
    { name: "Stephen Strange", role: "Architect", color: "border-amber-400 bg-amber-400/90 text-black", x: 350, y: 180, action: "Mapping SQLite parameters..." },
    { name: "Natasha Romanoff", role: "BA", color: "border-emerald-500 bg-emerald-500/90 text-white", x: 650, y: 320, action: "Refining Gherkin stories..." },
    { name: "Carol Danvers", role: "QA Lead", color: "border-fuchsia-500 bg-fuchsia-500/90 text-white", x: 180, y: 410, action: "Reviewing defect reports..." }
  ]);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Load Session & Board List
  useEffect(() => {
    const saved = localStorage.getItem("icdf_session");
    if (saved) {
      setSession(JSON.parse(saved));
    } else {
      const pmSession = { name: "Bruce Banner", designation: "Product Manager", department: "Product", role: "Product Manager", role_route: "product-manager", mode: "Hybrid", autonomy_pct: 70, approval_required: true, ai_model: "llama3" };
      localStorage.setItem("icdf_session", JSON.stringify(pmSession));
      setSession(pmSession);
    }
    fetchBoards();
  }, []);

  // Sync cursor positions organics
  useEffect(() => {
    const timer = setInterval(() => {
      setPeerCursors(prev => prev.map(c => {
        const dx = (Math.random() - 0.5) * 40;
        const dy = (Math.random() - 0.5) * 40;
        return {
          ...c,
          x: Math.max(50, Math.min(1000, c.x + dx)),
          y: Math.max(50, Math.min(500, c.y + dy))
        };
      }));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const fetchBoards = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/boards");
      if (res.ok) {
        const list = await res.json();
        setBoards(list);
      }
    } catch (err) {
      console.error("Failed to fetch boards", err);
    }
  };

  const loadBoardDetails = async (boardId: number) => {
    try {
      setSyncStatus("Fetching board...");
      const res = await fetch(`http://localhost:8000/api/boards/${boardId}`);
      if (res.ok) {
        const data = await res.json();
        setActiveBoard(data.board);
        
        // Map notes backend structure to frontend CanvasObject
        const mappedNotes: CanvasObject[] = data.notes.map((n: any) => {
          let cardDetailsParsed = undefined;
          if (n.card_details) {
            try {
              cardDetailsParsed = JSON.parse(n.card_details);
            } catch (err) {}
          }
          
          // Filter comments mapping
          const matchedComments = data.comments
            .filter((c: any) => c.note_id === n.note_id && !c.parent_comment_id)
            .map((c: any) => {
              const replies = data.comments
                .filter((r: any) => r.parent_comment_id === c.comment_id)
                .map((r: any) => ({
                  id: r.comment_id,
                  author: r.author,
                  role: r.role,
                  text: r.text,
                  timestamp: r.timestamp
                }));
              return {
                id: c.comment_id,
                author: c.author,
                role: c.role,
                text: c.text,
                timestamp: c.timestamp,
                replies,
                resolved: c.resolved
              };
            });

          return {
            id: n.note_id,
            type: n.type,
            x: n.x,
            y: n.y,
            width: n.width,
            height: n.height,
            color: n.color,
            text: n.text,
            stickyType: n.sticky_type,
            votes: n.votes,
            shapeType: n.shape_type,
            cardDetails: cardDetailsParsed,
            comments: matchedComments
          };
        });

        const mappedConns: CanvasConnector[] = data.connections.map((c: any) => ({
          id: c.connection_id,
          fromId: c.from_note_id,
          toId: c.to_note_id,
          type: c.type
        }));

        setObjects(mappedNotes);
        setConnectors(mappedConns);
        setSyncStatus("Database Synced");
        setLayoutMode("free");

        // Seed mock timeline snapshots for playback simulation
        setSavedSnapshots([
          { id: "snap-1", name: "Board Created", timestamp: "10:15 AM", objects: [] },
          { id: "snap-2", name: "Added Reference Features", timestamp: "10:45 AM", objects: mappedNotes.slice(0, Math.min(2, mappedNotes.length)) },
          { id: "snap-3", name: "Current State", timestamp: "11:20 AM", objects: mappedNotes }
        ]);
      }
    } catch (err) {
      setSyncStatus("Sync error");
    }
  };

  const createNewBoard = async () => {
    if (!newBoardName.trim()) return;
    try {
      const res = await fetch("http://localhost:8000/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newBoardName,
          template: selectedTemplate
        })
      });
      if (res.ok) {
        const board = await res.json();
        setNewBoardName("");
        fetchBoards();
        loadBoardDetails(board.id);
        setCopilotFeedback(`Board '${board.name}' initialized from template.`);
        setTimeout(() => setCopilotFeedback(null), 3000);
      }
    } catch (err) {
      console.error("Failed to create board", err);
    }
  };

  const handleSyncToDatabase = async (currentObjects = objects, currentConnectors = connectors) => {
    if (!activeBoard) return;
    try {
      setSyncStatus("Saving changes...");
      
      const flattenedComments: any[] = [];
      currentObjects.forEach(obj => {
        if (obj.comments) {
          obj.comments.forEach(c => {
            flattenedComments.push({
              note_id: obj.id,
              comment_id: c.id,
              author: c.author,
              role: c.role,
              text: c.text,
              timestamp: c.timestamp,
              parent_comment_id: null,
              resolved: c.resolved || false
            });
            if (c.replies) {
              c.replies.forEach(r => {
                flattenedComments.push({
                  note_id: obj.id,
                  comment_id: r.id,
                  author: r.author,
                  role: r.role,
                  text: r.text,
                  timestamp: r.timestamp,
                  parent_comment_id: c.id,
                  resolved: false
                });
              });
            }
          });
        }
      });

      const bodyPayload = {
        notes: currentObjects.map(o => ({
          note_id: o.id,
          type: o.type,
          x: o.x,
          y: o.y,
          width: o.width,
          height: o.height,
          color: o.color,
          text: o.text,
          sticky_type: o.stickyType || null,
          votes: o.votes || 0,
          shape_type: o.shapeType || null,
          card_details: o.cardDetails ? JSON.stringify(o.cardDetails) : "{}"
        })),
        connections: currentConnectors.map(c => ({
          connection_id: c.id,
          from_note_id: c.fromId,
          to_note_id: c.toId,
          type: c.type
        })),
        comments: flattenedComments,
        snapshots: []
      };

      const res = await fetch(`http://localhost:8000/api/boards/${activeBoard.id}/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload)
      });
      
      if (res.ok) {
        setSyncStatus("Database Synced");
      } else {
        setSyncStatus("Sync error");
      }
    } catch (err) {
      setSyncStatus("Offline mode");
    }
  };

  // Zooming via Wheel
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (!canvasRef.current) return;
    const zoomSpeed = 0.05;
    const direction = e.deltaY < 0 ? 1 : -1;
    const newZoom = Math.max(0.15, Math.min(3.0, zoom + direction * zoomSpeed));
    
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

  // Viewport Panning & Dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool === "pan" || e.button === 1 || e.shiftKey) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      e.preventDefault();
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

    if (draggedObjectId) {
      saveStateToHistory();
      setDraggedObjectId(null);
      handleSyncToDatabase();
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

  const saveStateToHistory = () => {
    setUndoStack(prev => [...prev, { objects: [...objects], connectors: [...connectors] }]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    setRedoStack(prev => [...prev, { objects: [...objects], connectors: [...connectors] }]);
    setObjects(previous.objects);
    setConnectors(previous.connectors);
    handleSyncToDatabase(previous.objects, previous.connectors);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(prev => prev.slice(0, -1));
    setUndoStack(prev => [...prev, { objects: [...objects], connectors: [...connectors] }]);
    setObjects(next.objects);
    setConnectors(next.connectors);
    handleSyncToDatabase(next.objects, next.connectors);
  };

  // Object Creation & DB syncs
  const handleCreateObject = (type: CanvasObject["type"], details?: string) => {
    saveStateToHistory();
    const id = `obj-${Date.now()}`;
    const gridCenter = {
      x: (400 - pan.x) / zoom,
      y: (200 - pan.y) / zoom
    };

    let newObj: CanvasObject = {
      id,
      type,
      x: gridCenter.x,
      y: gridCenter.y,
      width: type === "card" ? 200 : 150,
      height: type === "card" ? 150 : 100,
      color: "bg-[#050c18] border-cyan-500/30 text-cyan-400",
      text: type === "sticky" ? "Double click to write concept notes..." : type === "card" ? "New task story card..." : "New description block...",
      comments: []
    };

    if (type === "sticky") {
      newObj.stickyType = details || "Idea";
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
      newObj.color = colorMap[newObj.stickyType] || "bg-[#050c18] border-white/10 text-white";
    } else if (type === "shape") {
      newObj.shapeType = details || "rectangle";
      newObj.color = "border-cyan-400/40 bg-cyan-400/5 text-cyan-400";
    } else if (type === "card") {
      newObj.cardDetails = {
          type: details || "Story",
          owner: "Bruce Banner",
          priority: "Medium",
          status: "Backlog",
          estimate: "3 Pts",
          tags: ["Sprint-42"],
          attachments: []
      };
      newObj.color = "border-secondary/40 bg-secondary/5 text-white";
    }

    const updated = [...objects, newObj];
    setObjects(updated);
    setSelectedObjectId(id);
    handleSyncToDatabase(updated, connectors);
  };

  const handleDeleteObject = (id: string) => {
    saveStateToHistory();
    const updatedObjs = objects.filter(o => o.id !== id);
    const updatedConns = connectors.filter(c => c.fromId !== id && c.toId !== id);
    setObjects(updatedObjs);
    setConnectors(updatedConns);
    if (selectedObjectId === id) setSelectedObjectId(null);
    handleSyncToDatabase(updatedObjs, updatedConns);
  };

  const handleUpdateObjectText = (id: string, text: string) => {
    const updated = objects.map(o => o.id === id ? { ...o, text } : o);
    setObjects(updated);
  };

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
    const updated = [...connectors, newConn];
    setConnectors(updated);
    setConnectorMenu(null);
    handleSyncToDatabase(objects, updated);
  };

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

    const updated = objects.map(obj => {
      if (obj.id === activeCommentObjectId) {
        return {
          ...obj,
          comments: [...(obj.comments || []), newComment]
        };
      }
      return obj;
    });

    setObjects(updated);
    setNewCommentText("");
    handleSyncToDatabase(updated, connectors);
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

    const updated = objects.map(obj => {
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
    });

    setObjects(updated);
    setNewReplyText("");
    setActiveCommentIdForReply(null);
    handleSyncToDatabase(updated, connectors);
  };

  // Canvas 4.0 Advanced Features Implementations

  // 1. AI Board Co-Pilot commands parser & chat replies simulation
  const handleBoardChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardChatMessage.trim()) return;

    const userMsg = boardChatMessage;
    setBoardChatHistory(prev => [...prev, { sender: "user", text: userMsg }]);
    setBoardChatMessage("");

    setTimeout(() => {
      let reply = "";
      const query = userMsg.toLowerCase();

      if (query.includes("risk") || query.includes("blocker")) {
        const risks = objects.filter(o => o.stickyType === "Risk" || o.stickyType === "Issue");
        if (risks.length > 0) {
          reply = `I detected ${risks.length} active risk nodes on the canvas. High risk: "${risks[0].text}". I recommend scheduling a mitigation workshop.`;
          setIsRiskHeatmap(true);
        } else {
          reply = "The canvas doesn't contain explicit risk tags. I recommend adding a red 'Risk' sticky note for validation.";
        }
      } else if (query.includes("story") || query.includes("stories") || query.includes("generate stories")) {
        reply = "I parsed the features on your canvas and drafted 3 stories: 'Story: Implement SSO authentication routes', 'Story: Enforce tenant domain isolation middleware', and 'Story: Rotate token hashes'. Click 'Save Board' to store these.";
        handleCreateObject("card", "Story");
      } else if (query.includes("prd") || query.includes("convert to prd")) {
        reply = "Excellent. I will compile all sticky notes, requirements, and risk mitigation lanes into a single master PRD backlog spec. Click the ✨ EXECUTE BOARD button at the bottom right to complete this.";
      } else if (query.includes("sprint plan") || query.includes("sprint")) {
        reply = "Layout updated! I mapped out a sprint capacity guide card and structured stories into sprint-42 backlog lanes.";
        handleCreateObject("sticky", "Task");
      } else {
        reply = `I parsed your prompt. I recommend running a 'Canvas Audit Review' or converting this board to an active execution plan.`;
      }

      setBoardChatHistory(prev => [...prev, { sender: "copilot", text: reply }]);
    }, 1000);
  };

  // 2. Voice to Canvas Simulation
  const toggleVoiceRecording = () => {
    if (isVoiceRecording) {
      setIsVoiceRecording(false);
      handleVoiceSubmit();
    } else {
      setIsVoiceRecording(true);
      setVoiceInput("We need OTP authentication");
    }
  };

  const handleVoiceSubmit = async () => {
    if (!voiceInput.trim()) return;
    try {
      setSyncStatus("Voice parsing...");
      const res = await fetch("http://localhost:8000/api/boards/voice-parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: voiceInput })
      });
      if (res.ok) {
        const data = await res.json();
        
        // Translate returned elements
        const newElements: CanvasObject[] = data.elements.map((el: any) => ({
          id: `obj-voice-${Date.now()}-${el.id}`,
          type: el.type,
          x: el.x + (Math.random() - 0.5) * 100,
          y: el.y + (Math.random() - 0.5) * 100,
          width: el.width,
          height: el.height,
          color: el.color,
          text: el.text,
          stickyType: el.sticky_type,
          votes: el.votes,
          cardDetails: el.card_details,
          comments: []
        }));

        const newConns: CanvasConnector[] = data.connections.map((conn: any) => {
          // Map connection IDs matches
          const from = newElements.find(el => el.id.includes(conn.fromId));
          const to = newElements.find(el => el.id.includes(conn.toId));
          return {
            id: `conn-voice-${Date.now()}-${conn.id}`,
            fromId: from ? from.id : conn.fromId,
            toId: to ? to.id : conn.toId,
            type: conn.type
          };
        });

        const mergedObjs = [...objects, ...newElements];
        const mergedConns = [...connectors, ...newConns];
        setObjects(mergedObjs);
        setConnectors(mergedConns);
        setShowVoiceModal(false);
        setVoiceInput("");
        setCopilotFeedback(`Voice command parsed. Created Feature: ${data.concept} and connected backlog tasks.`);
        setTimeout(() => setCopilotFeedback(null), 4000);
        handleSyncToDatabase(mergedObjs, mergedConns);
      }
    } catch (err) {
      console.error("Voice parse failed", err);
      setSyncStatus("Voice error");
    }
  };

  // 3. Meeting to Canvas Simulation
  const handleMeetingUpload = async () => {
    try {
      setSyncStatus("Parsing meeting transcript...");
      const res = await fetch("http://localhost:8000/api/boards/upload-transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: meetingTitle,
          transcript: meetingTranscript
        })
      });
      if (res.ok) {
        const data = await res.json();
        
        const newElements: CanvasObject[] = data.elements.map((el: any) => ({
          id: `obj-meet-${Date.now()}-${el.id}`,
          type: el.type,
          x: el.x + (Math.random() - 0.5) * 100,
          y: el.y + (Math.random() - 0.5) * 100,
          width: el.width,
          height: el.height,
          color: el.color,
          text: el.text,
          stickyType: el.sticky_type,
          votes: el.votes,
          cardDetails: el.card_details,
          comments: []
        }));

        const newConns: CanvasConnector[] = data.connections.map((conn: any) => {
          const from = newElements.find(el => el.id.includes(conn.fromId));
          const to = newElements.find(el => el.id.includes(conn.toId));
          return {
            id: `conn-meet-${Date.now()}-${conn.id}`,
            fromId: from ? from.id : conn.fromId,
            toId: to ? to.id : conn.toId,
            type: conn.type
          };
        });

        const mergedObjs = [...objects, ...newElements];
        const mergedConns = [...connectors, ...newConns];
        setObjects(mergedObjs);
        setConnectors(mergedConns);
        setShowMeetingDrawer(false);
        setCopilotFeedback(`Transcript parsed. Generated 4 backlog cards & linked dependencies.`);
        setTimeout(() => setCopilotFeedback(null), 4000);
        handleSyncToDatabase(mergedObjs, mergedConns);
      }
    } catch (err) {
      console.error("Meeting parsing error", err);
      setSyncStatus("Upload error");
    }
  };

  // 4. User Story Mapping Layout Mode
  const toggleStoryMappingLayout = () => {
    if (layoutMode === "story-mapping") {
      setLayoutMode("free");
      return;
    }
    
    saveStateToHistory();
    setLayoutMode("story-mapping");
    
    // Reposition notes into columns/lanes
    // Activities (top lane), Features (2nd lane), Epics (3rd), Stories (4th), Tasks (5th)
    const updated = objects.map((obj, index) => {
      let y = 300;
      let x = 100 + (index % 4) * 220;
      
      if (obj.stickyType === "Feature" || obj.text.toLowerCase().includes("feat")) {
        y = 80;
      } else if (obj.stickyType === "Epic" || obj.text.toLowerCase().includes("epic")) {
        y = 200;
      } else if (obj.type === "card" || obj.stickyType === "Story") {
        y = 340;
      } else if (obj.stickyType === "Task" || obj.stickyType === "Action Item") {
        y = 500;
      } else {
        y = 640; // Requirements & ideas lower grid
      }
      
      // Auto-assign Story Points/acceptance details if card doesn't have it
      let newDetails = obj.cardDetails;
      if (obj.type === "card" && !newDetails) {
        newDetails = {
          type: "Story",
          owner: "Bruce Banner",
          priority: "High",
          status: "Sprint Backlog",
          estimate: "5 Pts",
          tags: ["Auto-Mapped"],
          attachments: []
        };
      }

      return {
        ...obj,
        x,
        y,
        cardDetails: newDetails
      };
    });

    setObjects(updated);
    setCopilotFeedback("Story Mapping active. Repositioned elements into Activities -> Epics -> Stories -> Tasks lanes.");
    setTimeout(() => setCopilotFeedback(null), 3000);
    handleSyncToDatabase(updated, connectors);
  };

  // 5. Customer Journey Mapping Layout Mode
  const toggleCustomerJourneyLayout = () => {
    if (layoutMode === "customer-journey") {
      setLayoutMode("free");
      return;
    }
    
    saveStateToHistory();
    setLayoutMode("customer-journey");
    
    // Stages: Awareness, Discovery, Signup, Usage, Retention
    const updated = objects.map((obj, index) => {
      const stageIndex = index % 5;
      const x = 100 + stageIndex * 240;
      const y = 150 + Math.floor(index / 5) * 160;

      return {
        ...obj,
        x,
        y
      };
    });

    setObjects(updated);
    setCopilotFeedback("Customer Journey Mapping layout active. Arranged elements into Awareness -> Signup -> Usage -> Retention columns.");
    setTimeout(() => setCopilotFeedback(null), 3000);
    handleSyncToDatabase(updated, connectors);
  };

  // 7. Run AI Multi-Role Audit Review
  const runMultiRoleReview = async () => {
    if (!activeBoard) return;
    try {
      setSyncStatus("AI reviewing...");
      const res = await fetch(`http://localhost:8000/api/boards/${activeBoard.id}/review`, {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json();
        setMultiRoleReview(data);
        setShowReviewModal(true);
        setSyncStatus("Database Synced");
      }
    } catch (err) {
      console.error("Multi-role audit review failed", err);
      setSyncStatus("Review error");
    }
  };

  // 8. Auto Task Generation (Execution Plan Builder)
  const handleAutoTaskGeneration = () => {
    saveStateToHistory();
    const currentId = Date.now();
    const newItems: CanvasObject[] = [
      {
        id: `epic-${currentId}`,
        type: "card",
        cardDetails: { type: "Epic", owner: "Stephen Strange", priority: "High", status: "Backlog", estimate: "13 Pts", tags: ["Plan"], attachments: [] },
        x: 150, y: 150, width: 200, height: 140,
        color: "border-secondary/40 bg-secondary/5 text-white",
        text: "Epic: Establish OAuth Redirection Gateway"
      },
      {
        id: `story-1-${currentId}`,
        type: "card",
        cardDetails: { type: "Story", owner: "Natasha Romanoff", priority: "High", status: "In Progress", estimate: "5 Pts", tags: ["Plan"], attachments: [] },
        x: 400, y: 150, width: 200, height: 140,
        color: "border-secondary/40 bg-secondary/5 text-white",
        text: "Story: Parse redirect URL parameters securely"
      },
      {
        id: `task-1-${currentId}`,
        type: "sticky",
        stickyType: "Task",
        x: 650, y: 150, width: 160, height: 110,
        color: "bg-teal-500/10 border-teal-500/30 text-teal-400",
        text: "Task: Implement token hashing functions in Python middleware",
        votes: 1
      },
      {
        id: `subtask-1-${currentId}`,
        type: "sticky",
        stickyType: "Requirement",
        x: 650, y: 300, width: 160, height: 110,
        color: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
        text: "Acceptance Criteria: Gateway must timeout after 5000ms delay",
        votes: 1
      }
    ];

    const newConns: CanvasConnector[] = [
      { id: `c1-${currentId}`, fromId: `epic-${currentId}`, toId: `story-1-${currentId}`, type: "Parent" },
      { id: `c2-${currentId}`, fromId: `story-1-${currentId}`, toId: `task-1-${currentId}`, type: "Depends On" },
      { id: `c3-${currentId}`, fromId: `subtask-1-${currentId}`, toId: `story-1-${currentId}`, type: "Blocks" }
    ];

    const mergedObjs = [...objects, ...newItems];
    const mergedConns = [...connectors, ...newConns];
    setObjects(mergedObjs);
    setConnectors(mergedConns);
    setCopilotFeedback("Generated execution plan: 1 Epic, 1 Story, 1 Task, 1 Acceptance criteria with dependencies.");
    setTimeout(() => setCopilotFeedback(null), 4000);
    handleSyncToDatabase(mergedObjs, mergedConns);
  };

  // 11. Execute Board Hero Flow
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
            if (activeBoard) {
              const res = await fetch(`http://localhost:8000/api/boards/${activeBoard.id}/execute`, {
                method: "POST"
              });
              if (res.ok) {
                const data = await res.json();
                setExecuteStep(5);
                setCopilotFeedback(`Board compiled successfully. Generated master PRD Spec and ${data.tasks_created - 1} backlog tasks.`);
                setTimeout(() => setCopilotFeedback(null), 5000);
              }
            }
          } catch (err) {
            console.error("Execute canvas failed", err);
            setExecuteStep(5);
          }
        }, 1500);
      }, 1500);
    }, 1500);
  };

  // 14. Convert Sticky to Persisted Backend Decision
  const handleConvertToDecision = async (obj: CanvasObject) => {
    if (!obj || obj.type !== "sticky") return;
    try {
      setSyncStatus("Converting to decision...");
      const res = await fetch("http://localhost:8000/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision: `Decision: ${obj.text}`,
          owner: session?.name || "Bruce Banner",
          impact: obj.votes && obj.votes > 4 ? "High" : "Medium",
          reason: "Converted directly from whiteboard sticky note concept."
        })
      });
      if (res.ok) {
        const decRecord = await res.json();
        
        // Update styling of the note
        const updated = objects.map(o => {
          if (o.id === obj.id) {
            return {
              ...o,
              stickyType: "Decision",
              color: "bg-amber-500/15 border-amber-500/40 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]",
              text: `[PERSISTED DECISION ID: ${decRecord.id}] ${o.text}`
            };
          }
          return o;
        });

        setObjects(updated);
        setCopilotFeedback(`Sticky successfully converted to persisted Decision Record #${decRecord.id} in system database.`);
        setTimeout(() => setCopilotFeedback(null), 3000);
        handleSyncToDatabase(updated, connectors);
      }
    } catch (err) {
      console.error("Decision conversion failed", err);
      setSyncStatus("Decision error");
    }
  };

  // 15. Knowledge Extraction Wiki Generator
  const handleExtractKnowledge = () => {
    if (!activeBoard) return;
    
    const decisions = objects.filter(o => o.stickyType === "Decision");
    const risks = objects.filter(o => o.stickyType === "Risk" || o.stickyType === "Issue");
    const requirements = objects.filter(o => o.stickyType === "Requirement");
    const stories = objects.filter(o => o.type === "card");

    let wiki = `# KNOWLEDGE ARTICLE: ${activeBoard.name.toUpperCase()}\n\n`;
    wiki += `* **Generated on**: ${new Date().toLocaleDateString()}\n`;
    wiki += `* **Template Context**: ${board.template}\n\n`;
    wiki += `## Executive Summary\n`;
    wiki += `This document consolidates knowledge extracted from the active collaborative canvas. It maps out functional requirements, identified system risks, and core architecture decisions.\n\n`;
    
    wiki += `## 1. System Requirements (${requirements.length})\n`;
    if (requirements.length === 0) wiki += `* No explicit requirements logged on the canvas.\n`;
    requirements.forEach((r, idx) => {
      wiki += `${idx + 1}. **${r.text}** (Votes: ${r.votes || 1})\n`;
    });
    wiki += `\n`;

    wiki += `## 2. Decisive Actions (${decisions.length})\n`;
    if (decisions.length === 0) wiki += `* No decisions finalized on this board.\n`;
    decisions.forEach((d, idx) => {
      wiki += `- ${d.text}\n`;
    });
    wiki += `\n`;

    wiki += `## 3. Risk Mitigation Matrices (${risks.length})\n`;
    if (risks.length === 0) wiki += `* Zero risks recorded. Systems validation clean.\n`;
    risks.forEach((r, idx) => {
      wiki += `- **[MITIGATE]** ${r.text}\n`;
    });
    wiki += `\n`;

    wiki += `## 4. Backlog Stories Map (${stories.length})\n`;
    stories.forEach((s, idx) => {
      wiki += `- **Story**: ${s.text} (${s.cardDetails?.estimate || "3 Pts"})\n`;
    });
    
    setWikiContent(wiki);
    setShowWikiDrawer(true);
  };

  // Calculate scores
  const getReadinessScore = () => {
    const hasReq = objects.some(o => o.stickyType === "Requirement");
    const hasRisk = objects.some(o => o.stickyType === "Risk");
    const hasCard = objects.some(o => o.type === "card");
    const hasConns = connectors.length > 0;

    let pm = 60 + (hasCard ? 20 : 0) + (hasConns ? 10 : 0);
    let ba = 50 + (hasReq ? 30 : 0) + (hasConns ? 10 : 0);
    let qa = 40 + (hasReq ? 25 : 0) + (hasRisk ? 25 : 0);
    let arch = 50 + (hasConns ? 30 : 0) + (hasRisk ? 10 : 0);

    const overall = Math.round((pm + ba + qa + arch) / 4);

    return { pm, ba, qa, arch, overall };
  };

  const getDeliveryImpactScore = () => {
    const cards = objects.filter(o => o.type === "card");
    const risks = objects.filter(o => o.stickyType === "Risk" || o.stickyType === "Issue");
    
    const complexity = cards.length > 5 ? "High" : cards.length > 2 ? "Medium" : "Low";
    const riskScore = risks.length > 3 ? "High" : risks.length > 1 ? "Medium" : "Low";
    
    let businessValue = 75;
    if (objects.some(o => o.votes && o.votes > 5)) businessValue = 90;
    
    let deliveryConfidence = 88 - (risks.length * 6);
    deliveryConfidence = Math.max(20, Math.min(99, deliveryConfidence));

    return {
      value: businessValue,
      risk: riskScore,
      complexity,
      confidence: deliveryConfidence,
      score: Math.round((businessValue + deliveryConfidence) / 2)
    };
  };

  const readiness = getReadinessScore();
  const scorecard = getDeliveryImpactScore();
  const selectedObject = objects.find(o => o.id === selectedObjectId);

  // Switch timeline snapshots playback simulation
  const handleTimelineIndexChange = (index: number) => {
    setTimelineIndex(index);
    if (index < 30) {
      setObjects(savedSnapshots[0].objects);
    } else if (index < 70) {
      setObjects(savedSnapshots[1].objects);
    } else {
      setObjects(savedSnapshots[2].objects);
    }
  };

  const board = activeBoard || { name: "Collaborative Board", template: "Brainstorm Board" };

  if (isDeveloperOrAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] max-w-xl mx-auto gap-6 text-center">
        <div className="h-16 w-16 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-2 font-mono">
          <h2 className="text-2xl font-bold tracking-tight text-white">ACCESS RESTRICTED</h2>
          <p className="text-xs uppercase tracking-widest text-rose-400">ICDF Canvas Engine 4.0</p>
          <p className="text-xs text-slate-400 leading-relaxed mt-3">
            Access Denied. The standalone Collaborative Board Canvas Workspace is locked for Developers and System Administrators. Workflows and tasks are routed to respective workspace dashboards.
          </p>
        </div>
        <button 
          onClick={() => window.location.href = "/"}
          className="px-4 py-2 bg-white/5 border border-white/10 hover:border-secondary hover:text-secondary rounded text-xs font-mono transition-all cursor-pointer"
        >
          &larr; BACK TO CORE OS
        </button>
      </div>
    );
  }

  // EMPTY STATE TEMPLATES CHOOSE
  if (!activeBoard) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 py-8 font-mono text-xs text-slate-400">
        <div className="text-center space-y-3 pb-6 border-b border-white/5">
          <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
            <Orbit className="h-8 w-8 text-secondary animate-pulse" />
            ICDF Collaboration Studio 4.0
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto text-xs leading-relaxed">
            Create or select an enterprise execution canvas where ideas generate specifications and compile directly to backlog tasks.
          </p>
        </div>

        {/* Existing boards list */}
        {boards.length > 0 && (
          <div className="space-y-3">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Active Board Logs</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {boards.map(b => (
                <div 
                  key={b.id} 
                  onClick={() => loadBoardDetails(b.id)}
                  className="p-4 bg-[#050c18] border border-white/5 hover:border-secondary hover:shadow-secondary/5 rounded-xl cursor-pointer transition-all flex justify-between items-center group"
                >
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-secondary transition-colors">{b.name}</h4>
                    <p className="text-[10px] text-slate-500 mt-1 uppercase font-mono">Template: {b.template}</p>
                  </div>
                  <ArrowRight className="h-4.5 w-4.5 text-slate-500 group-hover:text-secondary group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* New Board creation */}
        <div className="bg-[#050c18] border border-white/5 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <FolderPlus className="h-5 w-5 text-secondary" />
            <h3 className="text-sm font-bold text-white uppercase font-bold">Create New Board</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">Board Title</label>
                <input 
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="e.g. Product Discovery Workshop"
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 focus:outline-none focus:border-secondary font-sans text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">Workspace Template</label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full bg-[#0a1428] border border-white/10 text-white rounded-lg p-2.5 focus:outline-none focus:border-secondary cursor-pointer"
                >
                  <option value="Brainstorm Board">Brainstorm Board</option>
                  <option value="User Story Map">User Story Map</option>
                  <option value="Sprint Planning">Sprint Planning</option>
                  <option value="Architecture Design">Architecture Design</option>
                  <option value="RCA Workshop">RCA Workshop</option>
                  <option value="Process Mapping">Process Mapping</option>
                  <option value="Business Analysis Workshop">Business Analysis Workshop</option>
                  <option value="Product Discovery">Product Discovery</option>
                  <option value="Release Planning">Release Planning</option>
                  <option value="Risk Assessment">Risk Assessment</option>
                  <option value="Customer Journey Mapping">Customer Journey Mapping</option>
                  <option value="Executive Strategy Workshop">Executive Strategy Workshop</option>
                </select>
              </div>

              <button 
                onClick={createNewBoard}
                className="w-full py-2.5 bg-secondary text-black font-extrabold rounded-lg uppercase text-[10px] cursor-pointer hover:shadow-[0_0_15px_rgba(0,229,255,0.3)] transition-all"
              >
                INITIALIZE WORKSPACE
              </button>
            </div>

            <div className="space-y-3.5 bg-black/40 border border-white/5 rounded-xl p-4.5 font-sans leading-relaxed">
              <h4 className="text-xs text-white font-mono uppercase font-bold">Workspace Templates (9 Extended)</h4>
              <p className="text-[11px] text-slate-400">
                Supports multiple strategic discovery configurations:
              </p>
              <div className="space-y-1.5 text-[10px] text-slate-300 font-mono">
                <div>&bull; <span className="font-bold text-white">Customer Journey</span>: Map Awareness to Retention columns.</div>
                <div>&bull; <span className="font-bold text-white">Business Analysis</span>: Stakeholder needs & objectives workshop.</div>
                <div>&bull; <span className="font-bold text-white">Executive Strategy</span>: Key OKR alignments & target scoring logs.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // FULL WORKSPACE CANVAS MOUNTED (4.0 Cyber Vibe Theme)
  return (
    <div className={`space-y-5 transition-all duration-500 font-mono text-slate-300 ${isWarRoom ? "bg-[#0b0303] text-rose-300" : ""}`}>
      
      {/* 1. Header controls */}
      <div className={`flex flex-wrap justify-between items-center gap-4 border-b pb-4 ${isWarRoom ? "border-rose-900/50" : "border-white/5"}`}>
        <div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono uppercase tracking-widest">
            <button 
              onClick={() => { setActiveBoard(null); setObjects([]); setConnectors([]); fetchBoards(); }}
              className="hover:text-secondary cursor-pointer"
            >
              &larr; Studio Home
            </button>
            <span>/</span>
            <span className="text-slate-300 font-bold">{board.name}</span>
            <span className={`text-[9px] px-1.5 py-0.5 border rounded font-normal ${isWarRoom ? "bg-rose-950/40 border-rose-900/40 text-rose-400" : "bg-white/5 border-white/10 text-slate-400"}`}>
              {syncStatus}
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1">
            {board.name} 
          </h2>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-3">
          {/* Timeline slider trigger */}
          <button
            onClick={() => setShowTimelineReplay(!showTimelineReplay)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${showTimelineReplay ? "bg-accent/20 border-accent text-accent" : "bg-white/5 border-white/5 hover:bg-white/10"}`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>TIMELINE</span>
          </button>

          {/* Voice Command trigger */}
          <button
            onClick={() => setShowVoiceModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 text-[10px] font-bold cursor-pointer"
          >
            <Mic className="h-3.5 w-3.5 text-secondary" />
            <span>VOICE COMMAND</span>
          </button>

          {/* Meeting upload trigger */}
          <button
            onClick={() => setShowMeetingDrawer(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 text-[10px] font-bold cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-cyan-400" />
            <span>MEETING UPLOAD</span>
          </button>

          {/* War Room Toggle */}
          <button
            onClick={() => setIsWarRoom(!isWarRoom)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-bold cursor-pointer transition-all ${
              isWarRoom 
                ? "bg-rose-600 border-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse" 
                : "bg-rose-950/20 border-rose-900/30 text-rose-400 hover:bg-rose-950/40"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>WAR ROOM MODE</span>
          </button>

          <button 
            onClick={() => handleSyncToDatabase()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-secondary/15 hover:text-secondary rounded-lg border border-white/5 text-[10px] font-bold cursor-pointer transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>SAVE BOARD</span>
          </button>

          {/* Peer Presence indicators */}
          <div className={`flex items-center gap-3 border px-3.5 py-1.5 rounded-lg ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#060c18] border-white/5"}`}>
            <div className="flex items-center -space-x-2">
              <div className="h-7 w-7 rounded-full bg-secondary text-black border-2 border-[#081122] flex items-center justify-center text-[9px] font-extrabold cursor-help" title="Bruce Banner">PM</div>
              <div className="h-7 w-7 rounded-full bg-emerald-500 text-white border-2 border-[#081122] flex items-center justify-center text-[9px] font-extrabold cursor-help" title="Natasha Romanoff">BA</div>
              <div className="h-7 w-7 rounded-full bg-amber-400 text-black border-2 border-[#081122] flex items-center justify-center text-[9px] font-extrabold cursor-help" title="Stephen Strange">AR</div>
              <div className="h-7 w-7 rounded-full bg-fuchsia-500 text-white border-2 border-[#081122] flex items-center justify-center text-[9px] font-extrabold cursor-help" title="Carol Danvers">QA</div>
            </div>
            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Live AI Active</span>
          </div>
        </div>
      </div>

      {/* Replay timeline banner */}
      {showTimelineReplay && (
        <div className={`p-4 border rounded-2xl flex flex-col gap-3 transition-all ${isWarRoom ? "bg-[#1f0909] border-rose-900/60" : "bg-[#050c18] border-accent/20"}`}>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-accent animate-pulse" />
              TIMELINE REPLAY (snapshots logs)
            </span>
            <span className="text-[10px] text-slate-400">Replay Timeline Slider Index: {timelineIndex}%</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[10px]">CREATED</span>
            <input 
              type="range"
              min="0"
              max="100"
              value={timelineIndex}
              onChange={(e) => handleTimelineIndexChange(parseInt(e.target.value))}
              className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent"
            />
            <span className="text-[10px]">CURRENT</span>
          </div>
        </div>
      )}

      {/* 2. Workstation Panels (Infinite Canvas + Toolset) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Toolbar (1 Col) */}
        <div className={`lg:col-span-1 border rounded-2xl p-3 flex flex-row lg:flex-col justify-center gap-2 text-xs font-mono items-center shadow-lg ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#050c18] border-white/5"}`}>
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
                title="Create Text Block"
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
                onClick={() => setActiveTool("eraser")}
                className={`p-2 rounded-lg border transition-all cursor-pointer ${activeTool === "eraser" ? "bg-secondary/20 border-secondary text-white" : "border-white/5 text-slate-400 hover:bg-white/5"}`}
                title="Eraser"
              >
                <Trash2 className="h-4.5 w-4.5" />
              </button>
            </>
          )}

          <div className="border-t border-white/5 w-full my-1 hidden lg:block"></div>
          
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

          <div className="border-t border-white/5 w-full my-2 hidden lg:block"></div>
          
          {/* Dynamic layouts selectors */}
          <div className="flex flex-col gap-2">
            <button
              onClick={toggleStoryMappingLayout}
              className={`p-1.5 rounded text-[8px] font-bold border transition-all cursor-pointer ${layoutMode === "story-mapping" ? "bg-secondary text-black border-secondary" : "border-white/10 text-slate-400"}`}
              title="Toggle Story Mapping layout"
            >
              STORY MAP
            </button>
            <button
              onClick={toggleCustomerJourneyLayout}
              className={`p-1.5 rounded text-[8px] font-bold border transition-all cursor-pointer ${layoutMode === "customer-journey" ? "bg-cyan-400 text-black border-cyan-400" : "border-white/10 text-slate-400"}`}
              title="Toggle Customer Journey layout"
            >
              JOURNEY
            </button>
          </div>
        </div>

        {/* 3. Infinite Viewport Canvas (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Subheader tool strip */}
          <div className={`border p-3.5 rounded-2xl flex flex-wrap justify-between items-center gap-3 text-xs font-mono ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#050c18] border-white/5"}`}>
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
                className={`p-1.5 rounded border cursor-pointer flex items-center gap-1.5 ${snapToGrid ? "bg-secondary/20 border-secondary text-white" : "bg-white/5 border-white/5 text-slate-400"}`}
                title="Toggle Snap to Grid"
              >
                <Grid className="h-4 w-4" />
                <span className="text-[10px] hidden sm:inline">SNAP</span>
              </button>

              {/* Overlays */}
              <button
                onClick={() => setIsRiskHeatmap(!isRiskHeatmap)}
                className={`p-1.5 rounded border cursor-pointer flex items-center gap-1 ${isRiskHeatmap ? "bg-rose-500/20 border-rose-500/40 text-rose-400" : "bg-white/5 border-white/5 text-slate-400"}`}
                title="Toggle Risk Heatmap glows"
              >
                <AlertCircle className="h-4 w-4" />
                <span className="text-[10px] hidden sm:inline">RISK GLOW</span>
              </button>

              <button
                onClick={() => setIsDependencyVisualizer(!isDependencyVisualizer)}
                className={`p-1.5 rounded border cursor-pointer flex items-center gap-1 ${isDependencyVisualizer ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400" : "bg-white/5 border-white/5 text-slate-400"}`}
                title="Toggle Dependency Visualizer"
              >
                <Activity className="h-4 w-4" />
                <span className="text-[10px] hidden sm:inline">GRAPH</span>
              </button>
            </div>

            {/* Scale controls */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setZoom(prev => Math.max(0.15, prev - 0.1))}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[45px] text-center text-white font-bold">{Math.round(zoom * 100)}%</span>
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
          </div>

          {/* VIEWPORT BOX */}
          <div 
            ref={canvasRef}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`relative border rounded-2xl h-[520px] overflow-hidden select-none shadow-2xl transition-all ${
              isWarRoom 
                ? "bg-[#0b0303] border-rose-900/50 shadow-rose-950/20" 
                : "bg-[#030712] border-white/10 shadow-black/80"
            } ${activeTool === "pan" || isPanning ? "cursor-grabbing" : "cursor-default"}`}
          >
            
            {/* Dot Grid */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage: isWarRoom 
                  ? "radial-gradient(#f43f5e 1px, transparent 1px)" 
                  : "radial-gradient(#ffffff 1px, transparent 1px)",
                backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
                backgroundPosition: `${pan.x}px ${pan.y}px`
              }}
            />

            {/* Layout modes background labels */}
            {layoutMode === "customer-journey" && (
              <div 
                className="absolute top-4 w-[1300px] grid grid-cols-5 text-center pointer-events-none text-slate-600 uppercase tracking-widest text-[9px] font-bold transition-all"
                style={{
                  left: `${pan.x}px`,
                  transform: `scale(${zoom})`,
                  transformOrigin: "0 0"
                }}
              >
                <div className="border-r border-white/5 py-1">Awareness</div>
                <div className="border-r border-white/5 py-1">Discovery</div>
                <div className="border-r border-white/5 py-1">Signup</div>
                <div className="border-r border-white/5 py-1">Usage</div>
                <div className="py-1">Retention</div>
              </div>
            )}

            {/* Matrix transform inner viewport */}
            <div 
              className="absolute top-0 left-0 w-full h-full transform-gpu"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "0 0"
              }}
            >
              
              {/* SVG Connectors curves */}
              <svg className="absolute inset-0 w-[4000px] h-[4000px] pointer-events-none z-0">
                <defs>
                  <marker id="arrow-canvas" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill={isWarRoom ? "#f43f5e" : "#00e5ff"} />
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

                  const controlX = (start.x + end.x) / 2;
                  const pathD = `M ${start.x} ${start.y} C ${controlX} ${start.y}, ${controlX} ${end.y}, ${end.x} ${end.y}`;
                  
                  return (
                    <g key={conn.id} className="group pointer-events-auto">
                      <path 
                        d={pathD}
                        fill="none"
                        stroke={isWarRoom ? "#f43f5e" : isDependencyVisualizer ? "#00ffb2" : "#00e5ff"}
                        strokeWidth={2}
                        strokeDasharray={isDependencyVisualizer ? "5,5" : "none"}
                        strokeOpacity={0.65}
                        markerEnd="url(#arrow-canvas)"
                        className={`transition-all hover:stroke-accent hover:stroke-[3px] ${isDependencyVisualizer ? "animate-[dash_2s_linear_infinite]" : ""}`}
                      />
                      <foreignObject 
                        x={(start.x + end.x) / 2 - 40} 
                        y={(start.y + end.y) / 2 - 10} 
                        width={80} 
                        height={20}
                      >
                        <div className={`text-[8px] font-mono rounded text-center leading-none py-0.5 shadow backdrop-blur-sm border ${
                          isWarRoom 
                            ? "bg-rose-950 border-rose-900/50 text-rose-400" 
                            : "bg-[#050c18]/90 border-cyan-500/30 text-[#00e5ff]"
                        }`}>
                          {conn.type.toUpperCase()}
                        </div>
                      </foreignObject>

                      {!isExecutive && (
                        <foreignObject 
                          x={(start.x + end.x) / 2 - 45} 
                          y={(start.y + end.y) / 2 - 30} 
                          width={90} 
                          height={20}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const updatedConns = connectors.filter(c => c.id !== conn.id);
                              setConnectors(updatedConns);
                              handleSyncToDatabase(objects, updatedConns);
                            }}
                            className="bg-rose-500/20 border border-rose-500/30 text-rose-400 text-[7px] font-mono px-1 rounded mx-auto cursor-pointer"
                          >
                            DISCONNECT
                          </button>
                        </foreignObject>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Multiuser Simulated peer cursors */}
              {peerCursors.map(cursor => (
                <div 
                  key={cursor.name}
                  className="absolute pointer-events-none z-30 transition-all duration-300"
                  style={{ left: cursor.x, top: cursor.y }}
                >
                  <MousePointer className={`h-5 w-5 transform rotate-[-45deg] ${isWarRoom ? "text-rose-500" : "text-secondary"}`} />
                  <div className={`ml-4 mt-2 px-1.5 py-0.5 rounded text-[8px] font-mono border shadow-md flex flex-col ${cursor.color}`}>
                    <span className="font-bold">{cursor.name} ({cursor.role})</span>
                    <span className="opacity-75 italic text-[7px]">{cursor.action}</span>
                  </div>
                </div>
              ))}

              {/* Objects layer */}
              {objects.map(obj => {
                const isSelected = selectedObjectId === obj.id;
                
                // Risk Glow overlay calculation
                let customBorder = "";
                if (isRiskHeatmap) {
                  if (obj.stickyType === "Risk" || obj.stickyType === "Issue") {
                    customBorder = "border-rose-500 ring-2 ring-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.3)] animate-pulse";
                  } else if (obj.stickyType === "Decision" || obj.stickyType === "Requirement") {
                    customBorder = "border-amber-500 ring-1 ring-amber-500/35 shadow-[0_0_10px_rgba(245,158,11,0.15)]";
                  } else {
                    customBorder = "border-emerald-500/40 opacity-75";
                  }
                }

                return (
                  <div
                    key={obj.id}
                    onMouseDown={(e) => handleObjectClick(e, obj.id)}
                    className={`absolute rounded-xl border p-3.5 flex flex-col justify-between font-mono text-[9px] backdrop-blur-md transition-shadow select-none z-10 ${obj.color} ${customBorder} ${
                      isSelected ? "ring-2 ring-secondary shadow-[0_0_15px_rgba(0,229,255,0.15)] z-20" : "shadow-lg"
                    }`}
                    style={{
                      left: obj.x,
                      top: obj.y,
                      width: obj.width,
                      height: obj.height,
                    }}
                  >
                    <div className="flex justify-between items-start text-[8px] uppercase font-semibold text-slate-400">
                      <span>{obj.type.toUpperCase()}{obj.stickyType ? `: ${obj.stickyType}` : obj.shapeType ? `: ${obj.shapeType}` : ""}</span>
                      
                      <div className="flex items-center gap-1">
                        {obj.type === "sticky" && isSelected && !isExecutive && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleConvertToDecision(obj); }}
                            className="text-amber-400 hover:text-amber-300 font-bold text-[7px] bg-amber-400/10 border border-amber-400/20 px-1 rounded"
                            title="Convert note to persisted Decision record"
                          >
                            DECIDE
                          </button>
                        )}
                        {!isExecutive && isSelected && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteObject(obj.id); }}
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 my-2">
                      <textarea
                        value={obj.text}
                        disabled={isExecutive}
                        onChange={(e) => handleUpdateObjectText(obj.id, e.target.value)}
                        onBlur={() => handleSyncToDatabase()}
                        className="w-full h-full bg-transparent border-none text-white resize-none focus:outline-none font-sans text-xs leading-relaxed"
                      />
                    </div>

                    <div className="flex justify-between items-center text-[8px] border-t border-white/5 pt-1.5 text-slate-500">
                      {obj.type === "card" && obj.cardDetails && (
                        <div className="flex flex-wrap gap-1 text-[7px]">
                          <span className="px-1 bg-white/5 border border-white/10 rounded text-slate-300 font-bold">{obj.cardDetails.priority}</span>
                          <span className="px-1 bg-secondary/10 border border-secondary/20 rounded text-secondary font-bold">{obj.cardDetails.status}</span>
                          <span className="px-1 bg-accent/10 border border-accent/20 rounded text-accent">{obj.cardDetails.estimate}</span>
                        </div>
                      )}

                      {obj.type === "sticky" && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isExecutive) return;
                            const updated = objects.map(o => o.id === obj.id ? { ...o, votes: (o.votes || 0) + 1 } : o);
                            setObjects(updated);
                            handleSyncToDatabase(updated, connectors);
                          }}
                          className="px-1.5 py-0.5 bg-white/5 hover:bg-white/10 rounded font-bold uppercase text-[7px]"
                        >
                          VOTE: {obj.votes || 0}
                        </button>
                      )}

                      <button
                        onClick={(e) => { e.stopPropagation(); setActiveCommentObjectId(obj.id); }}
                        className="flex items-center gap-1 px-1 bg-[#060c18] border border-white/5 rounded text-[7px] text-slate-400 hover:text-secondary cursor-pointer"
                      >
                        <MessageSquare className="h-2.5 w-2.5" />
                        <span>{(obj.comments || []).length}</span>
                      </button>
                    </div>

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
            <div className={`absolute bottom-4 left-4 z-20 w-32 h-24 border rounded-lg p-1.5 backdrop-blur-sm pointer-events-none select-none hidden sm:block shadow-lg ${isWarRoom ? "bg-rose-950/90 border-rose-900/40" : "bg-[#0a1428]/95 border-white/10"}`}>
              <div className="text-[7px] text-slate-500 uppercase tracking-wider mb-1">Mini Map</div>
              <div className="relative w-full h-[58px] bg-black/60 rounded overflow-hidden border border-white/5">
                <div 
                  className="absolute border border-secondary bg-secondary/5 transition-all"
                  style={{
                    left: Math.max(0, Math.min(100, 40 - (pan.x / 10))),
                    top: Math.max(0, Math.min(58, 20 - (pan.y / 10))),
                    width: Math.max(8, Math.min(100, 100 / zoom)),
                    height: Math.max(8, Math.min(58, 58 / zoom)),
                  }}
                />
                {objects.map(o => (
                  <div 
                    key={o.id}
                    className="absolute bg-white/20 border border-white/10 rounded-sm"
                    style={{
                      left: Math.max(0, Math.min(100, 40 + ((o.x - pan.x) / 100))),
                      top: Math.max(0, Math.min(58, 20 + ((o.y - pan.y) / 100))),
                      width: Math.max(2, o.width / 100),
                      height: Math.max(2, o.height / 100),
                    }}
                  />
                ))}
              </div>
            </div>

          </div>

          {/* Bottom telemetry logs bar */}
          <div className={`border p-4 rounded-2xl flex flex-wrap gap-4 items-center justify-between font-mono text-[10px] text-slate-400 ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#050c18] border-white/5"}`}>
            <div className="flex items-center gap-2 text-xs">
              <span className={`h-2 w-2 rounded-full ${isWarRoom ? "bg-rose-500 animate-ping" : "bg-emerald-500"}`}></span>
              <span>{isWarRoom ? "CRITICAL INCIDENT CONSOLE ACTIVE" : "Workspace connected to SQLite database layer."}</span>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={handleExtractKnowledge}
                className="py-1.5 px-3 bg-white/5 hover:bg-white/10 rounded border border-white/5 font-bold cursor-pointer text-cyan-400"
              >
                EXTRACT KNOWLEDGE
              </button>
              
              <button 
                onClick={runMultiRoleReview}
                className="py-1.5 px-3 bg-white/5 hover:bg-secondary/15 hover:text-secondary rounded border border-white/5 font-bold cursor-pointer transition-all"
              >
                RUN CANVAS AUDIT REVIEW
              </button>
            </div>
          </div>

          {/* Digital War Room active status panel */}
          {isWarRoom && (
            <div className="p-4 bg-rose-950/20 border border-rose-900/40 rounded-2xl grid grid-cols-3 gap-4 font-mono text-[10px] text-rose-400">
              <div className="space-y-1">
                <div className="text-slate-500 uppercase">Threat Level Index</div>
                <div className="text-rose-500 font-bold text-sm">LEVEL RED (89%)</div>
              </div>
              <div className="space-y-1">
                <div className="text-slate-500 uppercase">Active DB locks</div>
                <div className="text-white font-bold text-sm">0 LOCKS ACTIVE</div>
              </div>
              <div className="space-y-1">
                <div className="text-slate-500 uppercase">AI Recovery Plan</div>
                <div className="text-accent font-bold text-sm">Operational (92.5%)</div>
              </div>
            </div>
          )}

        </div>

        {/* Right Side Panels: AI Canvas Analyzer, Comment feeds (3 Cols) */}
        <div className="lg:col-span-3 space-y-4 font-mono text-[10px] text-slate-400">
          
          {/* AI Board Chat Sidebar Toggle */}
          <button
            onClick={() => setShowBoardChat(!showBoardChat)}
            className={`w-full py-2.5 rounded-xl border font-bold flex items-center justify-center gap-2 ${showBoardChat ? "bg-accent text-black border-accent" : "bg-white/5 border-white/10 text-white"}`}
          >
            <Bot className="h-4 w-4" />
            <span>{showBoardChat ? "CLOSE BOARD CHAT" : "OPEN AI BOARD CHAT"}</span>
          </button>

          {/* 18. AI Board Chat Dialogue Box */}
          {showBoardChat && (
            <div className={`border rounded-2xl p-4 space-y-3 ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#050c18] border-white/5"}`}>
              <div className="text-xs font-bold text-white border-b border-white/5 pb-1 uppercase flex items-center gap-1.5">
                <Bot className="h-3.5 w-3.5 text-accent" />
                Board Chat Assistant
              </div>
              <div className="space-y-2 h-[150px] overflow-y-auto pr-1">
                {boardChatHistory.map((h, idx) => (
                  <div key={idx} className={`p-2 rounded ${h.sender === "user" ? "bg-white/5 text-right ml-4 text-white" : "bg-[#030712] mr-4 text-slate-300 border border-white/5"}`}>
                    <div className="text-[6px] text-slate-500">{h.sender.toUpperCase()}</div>
                    <p className="mt-0.5 leading-normal text-[9px] font-sans">{h.text}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleBoardChatSubmit} className="flex gap-1">
                <input 
                  type="text"
                  value={boardChatMessage}
                  onChange={(e) => setBoardChatMessage(e.target.value)}
                  placeholder="e.g. What are the top risks?"
                  className="flex-1 bg-black/60 border border-white/10 rounded p-1.5 text-[9px] text-white focus:outline-none focus:border-secondary"
                />
                <button type="submit" className="p-1.5 bg-secondary text-black rounded font-bold text-[8px]">ASK</button>
              </form>
            </div>
          )}

          {/* 12. Delivery Impact Scorecard */}
          <div className={`border rounded-2xl p-5 space-y-3.5 ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#050c18] border-white/5"}`}>
            <h3 className="text-xs font-bold text-white border-b border-white/5 pb-2 uppercase flex items-center gap-1.5">
              <Award className="h-4 w-4 text-secondary" />
              Delivery Impact Score
            </h3>
            <div className="space-y-2 font-mono text-[10px]">
              <div className="flex justify-between">
                <span>BUSINESS VALUE:</span>
                <span className="text-white font-bold">{scorecard.value}%</span>
              </div>
              <div className="flex justify-between">
                <span>RISK LEVEL:</span>
                <span className={`font-bold ${scorecard.risk === "High" ? "text-rose-500" : "text-amber-400"}`}>{scorecard.risk}</span>
              </div>
              <div className="flex justify-between">
                <span>COMPLEXITY:</span>
                <span className="text-white">{scorecard.complexity}</span>
              </div>
              <div className="flex justify-between">
                <span>DELIVERY CONFIDENCE:</span>
                <span className="text-accent font-bold">{scorecard.confidence}%</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-white/5 text-xs">
                <span>OVERALL SCORE:</span>
                <span className="text-secondary font-extrabold">{scorecard.score > 80 ? "A-" : "B+"} ({scorecard.score}/100)</span>
              </div>
            </div>
          </div>

          {/* 17. AI Execution Readiness Score */}
          <div className={`border rounded-2xl p-5 space-y-3.5 ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#050c18] border-white/5"}`}>
            <h3 className="text-xs font-bold text-white border-b border-white/5 pb-2 uppercase flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-accent animate-pulse" />
              AI Execution Readiness
            </h3>
            <div className="space-y-2 font-mono text-[9px]">
              <div className="flex justify-between items-center">
                <span>PM Story Map Checklist:</span>
                <span className="text-white font-bold">{readiness.pm}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>BA Requirements Coverage:</span>
                <span className="text-white font-bold">{readiness.ba}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>QA Test Coverage Plan:</span>
                <span className="text-white font-bold">{readiness.qa}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Architect Design Spec:</span>
                <span className="text-white font-bold">{readiness.arch}%</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-white/5 text-xs">
                <span>OVERALL READINESS:</span>
                <span className="text-accent font-extrabold">{readiness.overall}%</span>
              </div>
              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-1.5">
                <div className="bg-accent h-1.5 rounded-full" style={{ width: `${readiness.overall}%` }}></div>
              </div>
            </div>
          </div>

          {/* Canvas Analyzer widget */}
          <div className={`border rounded-2xl p-5 space-y-4 ${isWarRoom ? "bg-[#180505] border-rose-900/40" : "bg-[#050c18] border-white/5"}`}>
            <h3 className="text-xs font-bold text-white border-b border-white/5 pb-2 uppercase flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-accent" />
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

            {/* AI Action Operations buttons */}
            <div className="space-y-2 border-t border-white/5 pt-3">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest mb-2 font-bold">AI Operations Panel</div>
              
              <button 
                onClick={handleAutoTaskGeneration}
                className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-left px-2 cursor-pointer transition-colors text-white font-bold"
              >
                &bull; GENERATE EXECUTION PLAN
              </button>
              
              <button 
                onClick={() => {
                  setCopilotFeedback("Board summary generated based on cookie session parameters.");
                  setTimeout(() => setCopilotFeedback(null), 3000);
                }}
                className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-left px-2 cursor-pointer transition-colors"
              >
                &bull; SUMMARIZE BOARD
              </button>
              <button 
                onClick={() => {
                  setCopilotFeedback("Draft PRD specification successfully generated. Check Product Workspace.");
                  setTimeout(() => setCopilotFeedback(null), 3000);
                }}
                className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-left px-2 cursor-pointer transition-colors"
              >
                &bull; GENERATE PRD
              </button>
              <button 
                onClick={() => {
                  setCopilotFeedback("Stories pushed to backlog registry.");
                  setTimeout(() => setCopilotFeedback(null), 3000);
                }}
                className="w-full py-2 bg-[#00ffb2]/10 hover:bg-[#00ffb2]/20 border border-[#00ffb2]/30 text-[#00ffb2] rounded text-left px-2 cursor-pointer font-bold transition-colors"
              >
                &bull; PUSH TO BACKLOG
              </button>
            </div>
          </div>

          {/* Canvas comments feed */}
          {activeCommentObjectId && (
            <div className="bg-[#050c18] border border-cyan-500/20 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <h3 className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-cyan-400" />
                  Comments Feed
                </h3>
                <button 
                  onClick={() => setActiveCommentObjectId(null)}
                  className="text-slate-500 hover:text-white cursor-pointer"
                >
                  DISMISS
                </button>
              </div>

              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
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
                          className="text-[7px] text-secondary hover:underline cursor-pointer font-bold"
                        >
                          + REPLY TO COMMENT
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              {!isExecutive && (
                <form onSubmit={handleAddComment} className="flex gap-2 border-t border-white/5 pt-3">
                  <input 
                    type="text"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Type a comment..."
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

      {/* 3. Link select type Modal */}
      {connectorMenu && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-sm font-mono text-xs text-slate-400 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase border-b border-white/5 pb-2">
              Select Link Relationship
            </h3>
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

      {/* 4. Floating Action Button: Execute Canvas */}
      {!isExecutive && (
        <div className="fixed bottom-8 right-8 z-45">
          <button 
            onClick={handleExecuteCanvas}
            className="flex items-center gap-2 px-6 py-4 bg-gradient-to-r from-primary via-secondary to-accent hover:shadow-secondary/20 text-black font-extrabold text-xs rounded-full shadow-lg cursor-pointer transform hover:scale-105 transition-all animate-bounce"
          >
            <Sparkles className="h-4.5 w-4.5 text-black animate-spin-slow" />
            ✨ EXECUTE BOARD
          </button>
        </div>
      )}

      {/* 5. Execute Canvas Pipeline Modal */}
      {showExecuteModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-md font-mono text-xs text-slate-400 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-accent animate-spin" />
              Executing Whiteboard Canvas...
            </h3>

            <div className="space-y-4 font-mono text-xs text-slate-400">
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
                <div className="font-extrabold uppercase">✨ CANVAS SUCCESSFULLY EXECUTED</div>
                <div className="text-[10px] text-slate-300">Backlog generated, approval requests sent, and execution log appended to database.</div>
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

      {/* 6. AI Review audit Modal */}
      {showReviewModal && multiRoleReview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-2xl font-mono text-[10px] text-slate-400 space-y-6 h-[500px] flex flex-col justify-between">
            <h3 className="text-sm font-bold text-white uppercase border-b border-white/5 pb-2 flex items-center gap-2">
              <Bot className="h-5 w-5 text-secondary animate-pulse" />
              AI Multi-Role Board Canvas Audit Review
            </h3>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 my-4">
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI Business Analyst Review:</span>
                <p className="font-sans text-[11px] text-slate-300">{multiRoleReview.ba}</p>
              </div>
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI Product Manager Review:</span>
                <p className="font-sans text-[11px] text-slate-300">{multiRoleReview.pm}</p>
              </div>
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI Architect Review:</span>
                <p className="font-sans text-[11px] text-slate-300">{multiRoleReview.architect}</p>
              </div>
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI QA Review:</span>
                <p className="font-sans text-[11px] text-slate-300">{multiRoleReview.qa}</p>
              </div>
              <div className="p-3 bg-[#030712] border border-white/5 rounded">
                <span className="font-bold text-white uppercase block mb-1">AI Executive Review:</span>
                <p className="font-sans text-[11px] text-slate-300">{multiRoleReview.executive}</p>
              </div>
            </div>

            <button 
              onClick={() => setShowReviewModal(false)}
              className="w-full py-2 bg-secondary text-black font-extrabold rounded uppercase cursor-pointer"
            >
              CLOSE AUDIT REPORT
            </button>
          </div>
        </div>
      )}

      {/* Voice Parser Dialog */}
      {showVoiceModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-sm font-mono text-xs text-slate-400 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2 border-b border-white/5 pb-2">
              <Mic className="h-4.5 w-4.5 text-secondary animate-pulse" />
              Voice Command to Canvas
            </h3>
            
            <div className="space-y-3">
              <p className="text-[10px] text-slate-400 leading-normal">
                Click record to speak or type the user concept description below. The AI will parse requirements, stories, and tasks automatically.
              </p>
              
              <div className="flex gap-2">
                <button
                  onClick={toggleVoiceRecording}
                  className={`flex-1 py-3.5 rounded-lg border font-bold text-center cursor-pointer transition-all ${
                    isVoiceRecording 
                      ? "bg-rose-600 border-rose-500 text-white animate-pulse" 
                      : "bg-white/5 border-white/5 hover:bg-white/10 text-white"
                  }`}
                >
                  {isVoiceRecording ? "🛑 RECORDING (OTP auth)" : "🎙️ START RECORDING"}
                </button>
              </div>

              <textarea
                value={voiceInput}
                onChange={(e) => setVoiceInput(e.target.value)}
                placeholder="Or type voice input transcript here... (e.g. We need OTP authentication)"
                className="w-full bg-[#030712] border border-white/10 rounded p-2.5 text-xs text-white focus:outline-none focus:border-secondary h-20 font-sans leading-relaxed"
              />
            </div>

            <div className="flex gap-2">
              <button 
                onClick={handleVoiceSubmit}
                className="flex-1 py-2 bg-secondary text-black font-extrabold rounded cursor-pointer uppercase text-[10px]"
              >
                SUBMIT TRANSCRIPT
              </button>
              <button 
                onClick={() => { setShowVoiceModal(false); setVoiceInput(""); }}
                className="py-2 px-4 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer uppercase text-[10px]"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Meeting Upload drawer */}
      {showMeetingDrawer && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0a1428] border border-white/10 rounded-2xl p-6 w-full max-w-md font-mono text-xs text-slate-400 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2 border-b border-white/5 pb-2">
              <Upload className="h-4.5 w-4.5 text-cyan-400" />
              Upload Meeting Transcript
            </h3>

            <div className="space-y-3 text-[10px] text-slate-400">
              <div className="space-y-1">
                <label className="text-slate-500 uppercase">Meeting Title</label>
                <input 
                  type="text"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  className="w-full bg-[#030712] border border-white/10 rounded p-2 text-white focus:outline-none text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 uppercase">Transcript Document Text</label>
                <textarea
                  value={meetingTranscript}
                  onChange={(e) => setMeetingTranscript(e.target.value)}
                  className="w-full bg-[#030712] border border-white/10 rounded p-2 text-white focus:outline-none text-xs h-36 font-sans leading-relaxed"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={handleMeetingUpload}
                className="flex-1 py-2 bg-secondary text-black font-extrabold rounded cursor-pointer uppercase text-[10px]"
              >
                PARSE & GENERATE CANVAS CARDS
              </button>
              <button 
                onClick={() => setShowMeetingDrawer(false)}
                className="py-2 px-4 bg-white/5 hover:bg-white/10 rounded border border-white/5 cursor-pointer uppercase text-[10px]"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 15. Knowledge Article Wiki Viewer */}
      {showWikiDrawer && (
        <div className="fixed inset-y-0 right-0 w-full max-w-lg bg-[#0a1428] border-l border-white/10 shadow-2xl z-50 p-6 flex flex-col justify-between font-mono text-xs">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <FileCode className="h-5 w-5 text-secondary" />
              Extracted Knowledge Wiki
            </h3>
            <button onClick={() => setShowWikiDrawer(false)} className="text-slate-500 hover:text-white">&times; CLOSE</button>
          </div>

          <div className="flex-1 my-6 overflow-y-auto bg-black/40 border border-white/5 p-4 rounded-xl font-sans text-xs text-slate-300 leading-relaxed max-h-[70vh]">
            <pre className="whitespace-pre-wrap font-mono text-[10px] text-slate-400">{wikiContent}</pre>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(wikiContent);
                setCopilotFeedback("Knowledge wiki content copied to clipboard!");
                setTimeout(() => setCopilotFeedback(null), 3000);
              }}
              className="flex-1 py-2.5 bg-secondary text-black font-bold rounded uppercase text-[10px] text-center"
            >
              COPY TO CLIPBOARD
            </button>
            <button
              onClick={() => setShowWikiDrawer(false)}
              className="py-2.5 px-4 bg-white/5 hover:bg-white/10 rounded border border-white/5 uppercase text-[10px]"
            >
              DISMISS
            </button>
          </div>
        </div>
      )}

      {/* Floating feedback advisor toast */}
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
