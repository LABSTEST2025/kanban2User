"""Outil A2UI à schéma fixe : un résumé du tableau affiché dans le chat.

L'arbre de composants est figé dans `a2ui_schemas/board_summary.json`.
Le modèle ne choisit que quelles tâches montrer et le titre ; les compteurs
sont calculés ici à partir de l'état réel du tableau.
"""

from pathlib import Path

from copilotkit import a2ui
from langchain.tools import ToolRuntime, tool

# Doit être identique au catalogId passé à createCatalog() côté front.
CATALOG_ID = "copilotkit://kanban-catalog"
SURFACE_ID = "board-summary"
SCHEMA = a2ui.load_schema(Path(__file__).parent / "a2ui_schemas" / "board_summary.json")


@tool
def show_board_summary(title: str, task_ids: list[str], runtime: ToolRuntime) -> str:
    """Affiche dans le chat une carte de résumé du kanban : compteurs par
    colonne et la liste des tâches choisies.

    title : titre court de la carte, ex. "Où en est le sprint".
    task_ids : ids des tâches à lister (liste vide = toutes les tâches).
    """
    tasks = runtime.state.get("tasks", [])
    counts = {
        status: str(sum(1 for t in tasks if t["status"] == status))
        for status in ("todo", "in_progress", "done")
    }
    shown = [t for t in tasks if not task_ids or t["id"] in task_ids]
    return a2ui.render(
        operations=[
            a2ui.create_surface(SURFACE_ID, catalog_id=CATALOG_ID),
            a2ui.update_components(SURFACE_ID, SCHEMA),
            a2ui.update_data_model(
                SURFACE_ID, {"title": title, "counts": counts, "tasks": shown}
            ),
        ]
    )
