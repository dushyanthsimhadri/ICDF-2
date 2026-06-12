import os
import requests
from bs4 import BeautifulSoup
from duckduckgo_search import DDGS
from crewai.tools import tool

@tool("Web Search")
def web_search(query: str) -> str:
    """Search the web for a given query and return a list of relevant titles, URLs, and snippets."""
    try:
        with DDGS() as ddgs:
            results = ddgs.text(query, max_results=5)
            if not results:
                return "No search results found."
            
            formatted_results = []
            for r in results:
                formatted_results.append(
                    f"Title: {r.get('title', 'N/A')}\n"
                    f"URL: {r.get('href', 'N/A')}\n"
                    f"Snippet: {r.get('body', 'N/A')}\n"
                )
            return "\n---\n".join(formatted_results)
    except Exception as e:
        return f"Failed to perform search: {str(e)}"

@tool("Web Page Content Fetcher")
def web_fetch(url: str) -> str:
    """Fetch the clean text content of a web page using a headless browser (or fallback to HTTP request) and return its text."""
    # Try Playwright first
    try:
        from playwright.sync_api import sync_playwright
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                page = browser.new_page()
                page.goto(url, timeout=15000)
                content = page.content()
                browser.close()
            
            soup = BeautifulSoup(content, 'html.parser')
            for element in soup(["script", "style", "nav", "footer", "header"]):
                element.decompose()
            
            text = soup.get_text()
            lines = (line.strip() for line in text.splitlines())
            chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
            clean_text = '\n'.join(chunk for chunk in chunks if chunk)
            return clean_text[:6000] # Limit to 6000 chars to avoid LLM context overflow
        except Exception as playwright_error:
            # Fall back to requests if playwright is not set up or fails
            print(f"Playwright fetch failed, trying HTTP request fallback: {playwright_error}")
    except ImportError:
        pass
        
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, 'html.parser')
        for element in soup(["script", "style", "nav", "footer", "header"]):
            element.decompose()
            
        text = soup.get_text()
        lines = (line.strip() for line in text.splitlines())
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        clean_text = '\n'.join(chunk for chunk in chunks if chunk)
        return clean_text[:6000]
    except Exception as e:
        return f"Failed to retrieve web page content: {str(e)}"
