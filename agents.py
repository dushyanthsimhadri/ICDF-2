import os
from crewai import Agent, Task, Crew, Process, LLM
from dotenv import load_dotenv

# Import custom tools
from tools.browser_tools import web_search, web_fetch
from tools.system_tools import launch_application, type_and_enter, list_directory, read_file, write_file

# Load environment variables
load_dotenv()

# Get Ollama config from environment, defaulting to the model that is already installed on the system (qwen3:8b)
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen3:8b")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

print(f"Connecting to local Ollama at {OLLAMA_BASE_URL} using model '{OLLAMA_MODEL}'...")

# Connect to local Ollama using modern CrewAI LLM wrapper
local_llm = LLM(
    model=f"ollama/{OLLAMA_MODEL}",
    base_url=OLLAMA_BASE_URL
)

# ---------------------------------------------------------------------
# Define the Agent Hierarchy
# ---------------------------------------------------------------------

# Worker Agent 1: Handles local operations
desktop_worker = Agent(
    role="OS Automation Specialist",
    goal="Safely execute local terminal commands, manage files, and launch software applications.",
    backstory="An expert script-runner with granular access to the laptop's execution shell and keyboard simulator.",
    tools=[launch_application, type_and_enter, list_directory, read_file, write_file],
    llm=local_llm,
    verbose=True
)

# Worker Agent 2: Handles web tasks
web_worker = Agent(
    role="Web Research Navigator",
    goal="Open browsers, search documentation, and scrape daily dashboard information.",
    backstory="An expert cloud researcher skilled at navigating automated browser threads and extracting web information.",
    tools=[web_search, web_fetch],
    llm=local_llm,
    verbose=True
)

# The Orchestrator (Manager Agent)
manager_orchestrator = Agent(
    role="Operations Chief",
    goal="Receive the user's morning intent, break it down logically, and delegate tasks to specialized workers.",
    backstory="A high-level strategic planner that tracks execution state and ensures safety.",
    llm=local_llm,
    verbose=True
)

# ---------------------------------------------------------------------
# Execution Flow: The Morning Routine Builder
# ---------------------------------------------------------------------
def run_morning_routine(user_custom_prompt: str):
    """Assembles the execution crew and kicks off the topological tasks."""
    
    # Dynamic workflow task
    daily_task = Task(
        description=(
            f"Process this daily user instruction: '{user_custom_prompt}'. "
            f"Break it down into sub-tasks and delegate them to your workers (OS Automation Specialist and Web Research Navigator). "
            f"Verify that they run the necessary browser/OS operations. Once done, compile a complete report."
        ),
        expected_output="A structured markdown confirmation detailing every completed action, output files created, and final summary.",
        agent=manager_orchestrator
    )
    
    desktop_crew = Crew(
        agents=[desktop_worker, web_worker],
        tasks=[daily_task],
        manager_agent=manager_orchestrator, # Enforces user's manager agent
        process=Process.hierarchical, # Enforces Manager -> Worker structure
        verbose=True
    )
    
    # Execute the crew routine
    result = desktop_crew.kickoff()
    return result
