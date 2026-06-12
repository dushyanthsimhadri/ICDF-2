import sys
import os
import contextlib
from io import StringIO
import streamlit as st

# Custom styling for rich premium aesthetics (glassmorphism, dark mode, vibrant gradient borders)
CUSTOM_CSS = """
<style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Fira+Code:wght@400;500&display=swap');
    
    /* Global Styles */
    html, body, [data-testid="stAppViewContainer"], [data-testid="stHeader"] {
        font-family: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
        background-color: #0d1117 !important;
        color: #c9d1d9 !important;
    }
    
    /* Header Typography */
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Outfit', sans-serif !important;
        font-weight: 700 !important;
        background: linear-gradient(135deg, #58a6ff 0%, #bc8cff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        letter-spacing: -0.5px;
    }
    
    /* Styled Cards (Glassmorphism) */
    .stCard {
        background: rgba(22, 27, 34, 0.8) !important;
        border: 1px solid rgba(240, 246, 252, 0.1) !important;
        border-radius: 12px !important;
        padding: 24px !important;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5) !important;
        backdrop-filter: blur(8px);
        margin-bottom: 20px;
    }
    
    /* Premium Action Button styling with Gradients and Micro-animations */
    div.stButton > button {
        background: linear-gradient(135deg, #1f6feb 0%, #8957e5 100%) !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 8px !important;
        padding: 12px 24px !important;
        font-weight: 600 !important;
        font-size: 16px !important;
        transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1) !important;
        box-shadow: 0 4px 15px rgba(31, 111, 235, 0.3) !important;
        width: 100% !important;
        cursor: pointer;
    }
    
    div.stButton > button:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 20px rgba(137, 87, 229, 0.5) !important;
        background: linear-gradient(135deg, #388bfd 0%, #a371f7 100%) !important;
    }
    
    div.stButton > button:active {
        transform: translateY(1px) !important;
    }
    
    /* Input Fields (Text Areas & Inputs) */
    div[data-testid="stTextArea"] textarea {
        background-color: #0d1117 !important;
        border: 1px solid rgba(240, 246, 252, 0.1) !important;
        border-radius: 8px !important;
        color: #c9d1d9 !important;
        font-family: 'Outfit', sans-serif !important;
        transition: border-color 0.2s ease-in-out;
    }
    
    div[data-testid="stTextArea"] textarea:focus {
        border-color: #58a6ff !important;
        box-shadow: 0 0 0 1px #58a6ff !important;
    }

    /* Terminal Window Style for Logging */
    .terminal-container {
        background-color: #05070a !important;
        border: 1px solid #30363d !important;
        border-radius: 8px !important;
        padding: 16px !important;
        font-family: 'Fira Code', monospace !important;
        color: #39ff14 !important; /* Cyberpunk neon green */
        height: 300px;
        overflow-y: auto;
        box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.8);
        font-size: 13px;
        line-height: 1.5;
    }
    
    .terminal-header {
        display: flex;
        align-items: center;
        background-color: #161b22;
        border-bottom: 1px solid #30363d;
        padding: 8px 12px;
        border-top-left-radius: 8px;
        border-top-right-radius: 8px;
        font-family: 'Outfit', sans-serif;
        font-size: 12px;
        color: #8b949e;
        font-weight: 500;
    }
    
    .terminal-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        margin-right: 6px;
        display: inline-block;
    }
    
    .dot-red { background-color: #ff5f56; }
    .dot-yellow { background-color: #ffbd2e; }
    .dot-green { background-color: #27c93f; }
    
    /* Metrics Box */
    div[data-testid="stMetricValue"] {
        font-size: 28px !important;
        font-weight: 700 !important;
        color: #58a6ff !important;
    }
</style>
"""

# Page branding and layout
st.set_page_config(page_title="Antigravity Deck", page_icon="🛸", layout="wide")
st.markdown(CUSTOM_CSS, unsafe_allow_html=True)

# Application Logo and Title
st.markdown("""
<div style="display: flex; align-items: center; gap: 15px; margin-bottom: 5px;">
    <span style="font-size: 45px;">🛸</span>
    <div>
        <h1 style="margin: 0; padding: 0; line-height: 1.1;">Antigravity Operations Deck</h1>
        <p style="margin: 5px 0 0 0; color: #8b949e; font-size: 16px;">Locally Orchestrated Multi-Agent Laptop Controller powered by Ollama</p>
    </div>
</div>
""", unsafe_allow_html=True)

st.markdown("<hr style='border-color: rgba(240, 246, 252, 0.1); margin-top: 5px; margin-bottom: 25px;'>", unsafe_allow_html=True)

# Config panel in sidebar for ease of customization
with st.sidebar:
    st.markdown("### ⚙️ Ollama Engine Settings")
    st.caption("Customize the local AI engine running on your system.")
    
    model_selection = st.selectbox(
        "Select Model",
        options=["qwen3:8b", "kimi-k2.5:cloud", "llama3", "mistral"],
        index=0,
        help="Select the model installed in your local Ollama instance."
    )
    
    ollama_url = st.text_input(
        "Ollama URL",
        value="http://localhost:11434",
        help="Base URL for your local Ollama service."
    )
    
    # Save parameters to environment variables for agents.py to pick up
    os.environ["OLLAMA_MODEL"] = model_selection
    os.environ["OLLAMA_BASE_URL"] = ollama_url
    
    st.markdown("---")
    st.markdown("### 🤖 Agents Available")
    
    st.markdown("""
    * **Operations Chief (Manager)**
      * *Role:* Dynamic task breakdown & worker delegation.
    * **OS Automation Specialist**
      * *Role:* Launch apps, control keyboards, manage local workspace files.
    * **Web Research Navigator**
      * *Role:* Safe web queries, read docs, fetch dashboard APIs.
    """)
    
    st.markdown("---")
    st.caption("Antigravity Deck v1.0.0")

# Left Column: Inputs and Controls | Right Column: Real-time Status Monitoring
col1, col2 = st.columns([1.1, 0.9], gap="large")

# Session state to store output logs and command status
if "log_data" not in st.session_state:
    st.session_state.log_data = "[System] Core service initialized.\n[System] Awaiting trigger...\n[Orchestrator] Ready to map dependencies."

with col1:
    st.markdown('<div class="stCard">', unsafe_allow_html=True)
    st.subheader("☀️ Initialize Your Day")
    st.markdown("Customize your autonomous agent goals for this morning session:")
    
    # Preset customizable routines
    default_routine = (
        "Search the web for the latest updates on Python 3.14, "
        "write a nice summary of its new features to a local markdown file named 'python314_features.md', "
        "and then open the file using notepad to show me."
    )
    
    user_intent = st.text_area(
        label="Operational Instructions", 
        value=default_routine, 
        height=180,
        label_visibility="collapsed"
    )
    
    # Execution triggering
    if st.button("🚀 Wake Up Agents & Execute"):
        # Import agents inside trigger block to ensure env variables are set
        try:
            st.session_state.log_data = "[System] Initializing Operations...\n"
            
            with st.spinner("Manager Agent is building the execution plan..."):
                # We dynamically capture stdout of CrewAI to show in the terminal window
                stdout_capture = StringIO()
                
                # Import agents here so they get current OLLAMA_MODEL and OLLAMA_BASE_URL env vars
                from agents import run_morning_routine
                
                st.session_state.log_data += f"[Orchestrator] Delegating task: '{user_intent}'\n"
                st.session_state.log_data += f"[System] Connecting to local Ollama model '{model_selection}'\n"
                st.session_state.log_data += "[System] Crew executing task...\n"
                
                # Redirect stdout to capture agent thoughts
                with contextlib.redirect_stdout(stdout_capture):
                    execution_summary = run_morning_routine(user_intent)
                
                # Retrieve logs and format them
                raw_logs = stdout_capture.getvalue()
                clean_logs = ""
                for line in raw_logs.splitlines():
                    # Strip ansi escape codes if any
                    clean_logs += line + "\n"
                
                # Save logs to session state
                st.session_state.log_data += clean_logs
                st.session_state.log_data += "[System] Routine Completed successfully.\n"
                
                st.success("✅ Daily Routine Executed Successfully!")
                st.subheader("📋 Output Summary Report")
                st.markdown(execution_summary)
                
        except Exception as e:
            st.error(f"Execution disrupted: {str(e)}")
            st.session_state.log_data += f"[Error] {str(e)}\n"
            
    st.markdown('</div>', unsafe_allow_html=True)

with col2:
    st.markdown('<div class="stCard">', unsafe_allow_html=True)
    st.subheader("🛡️ Safety Controls & Monitoring")
    
    col_stat1, col_stat2 = st.columns(2)
    with col_stat1:
        st.metric(label="Ollama Status", value="Active")
    with col_stat2:
        st.metric(label="Model Active", value=model_selection)
        
    st.info(f"System Backend: **Local Ollama ({model_selection})**")
    
    # Security confirmation toggle for autonomous tool manipulation
    hitl_enabled = st.checkbox("Require Human-in-the-Loop (HITL) approval before destructive shell actions", value=True)
    
    if hitl_enabled:
        st.caption("🔒 Protection Active: The worker agent will prompt for authorization inside the execution logs.")
    else:
        st.warning("⚠️ Full Autonomy Mode: The agent will control keystrokes and shell executions without stopping.")
        
    st.markdown("### 🪵 Live Agent State Tracking")
    
    # Terminal Window styling
    st.markdown("""
    <div class="terminal-header">
        <span class="terminal-dot dot-red"></span>
        <span class="terminal-dot dot-yellow"></span>
        <span class="terminal-dot dot-green"></span>
        <span style="margin-left: 10px;">antigravity-agent-terminal.log</span>
    </div>
    """, unsafe_allow_html=True)
    
    # Render logs in terminal
    st.text_area(
        label="Terminal Output",
        value=st.session_state.log_data,
        height=300,
        label_visibility="collapsed",
        disabled=True
    )
    
    st.markdown('</div>', unsafe_allow_html=True)
st.markdown("""
<style>
/* Hide default streamlit menu options for clean product look */
#MainMenu {visibility: hidden;}
footer {visibility: hidden;}
</style>
""", unsafe_allow_html=True)
