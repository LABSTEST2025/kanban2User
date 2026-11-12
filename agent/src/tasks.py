"""État du kanban et outils qui le modifient.

Le tableau vit dans l'état de l'agent (`AgentState.tasks`). Le front le lit
avec `useAgent()` et l'écrit avec `agent.setState(...)` : l'agent et
l'utilisateur travaillent sur la même liste.
"""

import uuid
from typing import Literal, TypedDict

from langchain.agents import AgentState as BaseAgentState
from langchain.messages import ToolMessage
from langchain.tools import ToolRuntime, tool
from langgraph.types import Command

Status = Literal["todo", "in_progress", "done"]


class Task(TypedDict):
    id: str
    title: str
    description: str
    status: Status


class AgentState(BaseAgentState):
    tasks: list[Task]


@tool
def manage_tasks(tasks: list[Task], runtime: ToolRuntime) -> Command:
    """Remplace la liste complète des tâches du kanban.

    Passe TOUJOURS la liste entière (tâches existantes + modifications), jamais
    un diff. status vaut "todo", "in_progress" ou "done". Laisse id vide pour
    une nouvelle tâche.
    """
    for task in tasks:
        if not task.get("id"):
            task["id"] = str(uuid.uuid4())
    return Command(
        update={
            "tasks": tasks,
            "messages": [
                ToolMessage(
                    content=f"Tableau mis à jour ({len(tasks)} tâches).",
                    tool_call_id=runtime.tool_call_id,
                )
            ],
        }
    )


@tool
def get_tasks(runtime: ToolRuntime) -> list[Task]:
    """Renvoie la liste actuelle des tâches du kanban."""
    return runtime.state.get("tasks", [])


task_tools = [manage_tasks, get_tasks]
