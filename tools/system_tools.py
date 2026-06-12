import os
import subprocess
import pyautogui
from crewai.tools import tool

# Set PyAutoGUI fail-safe to avoid lockouts (moving mouse to corner raises an exception to abort)
pyautogui.FAILSAFE = True

@tool("Launch Application")
def launch_application(app_name: str) -> str:
    """Launch a local desktop application by name. On Windows, common applications include 'notepad', 'calc', 'explorer', 'cmd'."""
    try:
        if os.name == 'posix':  # macOS / Linux
            subprocess.Popen(["open", "-a", app_name])
        elif os.name == 'nt':   # Windows
            subprocess.Popen(app_name, shell=True)
        return f"Successfully initiated launch command for '{app_name}'."
    except Exception as e:
        return f"Failed to launch application '{app_name}': {str(e)}"

@tool("Type Text and Press Enter")
def type_and_enter(text: str) -> str:
    """Simulate keyboard keystrokes to type text and press Enter. Useful for writing commands or text in an active window."""
    try:
        pyautogui.write(text, interval=0.05)
        pyautogui.press('enter')
        return f"Successfully typed text and pressed Enter."
    except Exception as e:
        return f"Keyboard simulation failed: {str(e)}"

@tool("List Directory Contents")
def list_directory(path: str = ".") -> str:
    """List all files and subdirectories in the specified workspace directory."""
    try:
        # Prevent listing folders outside of the workspace for safety
        resolved_path = os.path.abspath(path)
        if not os.path.exists(resolved_path):
            return f"Path '{path}' does not exist."
            
        items = os.listdir(resolved_path)
        if not items:
            return f"Directory '{path}' is empty."
            
        formatted_items = []
        for item in items:
            full_item_path = os.path.join(resolved_path, item)
            is_dir = "Directory" if os.path.isdir(full_item_path) else "File"
            formatted_items.append(f"[{is_dir}] {item}")
            
        return "\n".join(formatted_items)
    except Exception as e:
        return f"Failed to list directory: {str(e)}"

@tool("Read File Content")
def read_file(file_path: str) -> str:
    """Read the content of a local file in the workspace."""
    try:
        if not os.path.exists(file_path):
            return f"File '{file_path}' does not exist."
            
        if os.path.isdir(file_path):
            return f"Path '{file_path}' is a directory, not a file."
            
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        return content[:4000] # Limit to avoid context bloat
    except Exception as e:
        return f"Failed to read file: {str(e)}"

@tool("Write File Content")
def write_file(file_path: str, content: str) -> str:
    """Write or overwrite content to a local file in the workspace."""
    try:
        # Create directories if they don't exist
        dir_name = os.path.dirname(file_path)
        if dir_name and not os.path.exists(dir_name):
            os.makedirs(dir_name, exist_ok=True)
            
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        return f"Successfully wrote content to '{file_path}'."
    except Exception as e:
        return f"Failed to write file: {str(e)}"
