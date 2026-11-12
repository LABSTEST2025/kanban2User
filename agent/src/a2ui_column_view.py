from pathlib import Path
from typing import Literal

from copilotkit import a2ui
from langchain.tools import ToolRuntime, tool

from src.a2ui_board_summary import CATALOG_ID  # même catalogue que le résumé

SURFACE_ID = "column-view"  # un id différent de "board-summary"
SCHEMA = a2ui.load_schema(Path(__file__).parent / "a2ui_schemas" / "column_view.json")

COLUMN_LABEL = {"todo": "À faire", "in_progress": "En cours", "done": "Terminé"}


@tool
def show_column(status: Literal["todo", "in_progress", "done"], runtime: ToolRuntime) -> str:
        
    """Affiche dans le chat une carte avec les tâches d'UNE colonne du kanban.

    status : la colonne à afficher, "todo", "in_progress" ou "done".
    """
    # Le calcul : on filtre l'état réel du tableau.
    tasks = [t for t in runtime.state.get("tasks", []) if t["status"] == status]

    return a2ui.render(
        operations=[
            a2ui.create_surface(SURFACE_ID, catalog_id=CATALOG_ID),
            a2ui.update_components(SURFACE_ID, SCHEMA),
            a2ui.update_data_model(
                SURFACE_ID,
                {
                    "title": f"Colonne « {COLUMN_LABEL[status]} »",
                    "count": str(len(tasks)),  # Metric attend une chaîne
                    "tasks": tasks,
                },
            ),
        ]
    )