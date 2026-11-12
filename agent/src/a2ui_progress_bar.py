from pathlib import Path

from copilotkit import a2ui
from langchain.tools import ToolRuntime, tool

from src.a2ui_board_summary import CATALOG_ID

SURFACE_ID = "progress"
SCHEMA = a2ui.load_schema(Path(__file__).parent / "a2ui_schemas" / "progress_bar.json")


@tool
def show_progress(runtime: ToolRuntime) -> str:
    """Affiche dans le chat l'avancement du kanban sous forme de barres de
    progression (pourcentage de tâches par colonne)."""
    tasks = runtime.state.get("tasks", [])
    total = len(tasks)

    # Le calcul : la part de chaque colonne, en pourcentage arrondi.
    def pct(status: str) -> str:
        if total == 0:
            return "0"  # évite la division par zéro sur un tableau vide
        n = sum(1 for t in tasks if t["status"] == status)
        return str(round(100 * n / total))

    done = sum(1 for t in tasks if t["status"] == "done")

    return a2ui.render(
        operations=[
            a2ui.create_surface(SURFACE_ID, catalog_id=CATALOG_ID),
            a2ui.update_components(SURFACE_ID, SCHEMA),
            a2ui.update_data_model(
                SURFACE_ID,
                {
                    "summary": f"{done} tâche(s) terminée(s) sur {total}.",
                    "percent": {
                        "done": pct("done"),
                        "in_progress": pct("in_progress"),
                        "todo": pct("todo"),
                    },
                },
            ),
        ]
    )