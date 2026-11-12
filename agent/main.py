"""Point d'entrée de l'agent : un serveur FastAPI qui expose l'agent
LangGraph en AG-UI sur http://localhost:8123/ (aucun service hébergé).

Lancer : uv run main.py
"""

import os

import uvicorn
from ag_ui_langgraph import add_langgraph_fastapi_endpoint
from copilotkit import (
    CopilotKitMiddleware,
    LangGraphAGUIAgent,
    StateItem,
    StateStreamingMiddleware,
)
from dotenv import load_dotenv
from fastapi import FastAPI
from langchain.agents import create_agent
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import MemorySaver

from src.a2ui_board_summary import show_board_summary
from src.a2ui_column_view import show_column
from src.a2ui_progress_bar import show_progress
from src.tasks import AgentState, task_tools

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

# OpenRouter expose une API compatible OpenAI : on garde ChatOpenAI en
# changeant l'URL de base et la clé.
model = ChatOpenAI(
    model=os.getenv("OPENROUTER_MODEL", "openai/gpt-5.5"),
    base_url=os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1"),
    api_key=os.environ["OPENROUTER_API_KEY"],
    model_kwargs={"parallel_tool_calls": False},
)

graph = create_agent(
    model=model,
    tools=[*task_tools, show_board_summary, show_column, show_progress],
    middleware=[
        CopilotKitMiddleware(),
        # Diffuse les tâches pendant que le modèle écrit les arguments de
        # manage_tasks : les cartes apparaissent au fil de l'eau.
        StateStreamingMiddleware(
            StateItem(state_key="tasks", tool="manage_tasks", tool_argument="tasks")
        ),
    ],
    state_schema=AgentState,
    checkpointer=MemorySaver(),
    system_prompt="""
Tu es l'assistant d'un tableau kanban à trois colonnes : todo, in_progress, done.
Réponds en une ou deux phrases, dans la langue de l'utilisateur.

- Pour lire le tableau : get_tasks (l'état peut avoir été modifié par l'utilisateur).
- Pour ajouter, modifier, déplacer ou supprimer des tâches : manage_tasks avec la
  liste COMPLÈTE des tâches.
- Pour un point d'avancement ou un résumé : show_board_summary, qui affiche une
  carte dans le chat. Ne répète pas son contenu en texte.
- Pour montrer les tâches d'une seule colonne : show_column. Ne répète pas
  son contenu en texte.
- Pour l'avancement en pourcentage : show_progress. Ne répète pas son
  contenu en texte.
"""
)

app = FastAPI(title="kanban-agent")
# POST / pour les runs AG-UI, GET /health pour vérifier que l'agent tourne.
add_langgraph_fastapi_endpoint(
    app, LangGraphAGUIAgent(name="default", graph=graph), path="/"
)


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=int(os.getenv("AGENT_PORT", "8123")),
        reload=True,
    )
