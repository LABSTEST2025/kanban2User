"use client";

/**
 * Catalogue A2UI — rendus React.
 *
 * catalogId doit être identique à CATALOG_ID dans
 * agent/src/a2ui_board_summary.py.
 */
import { createCatalog } from "@copilotkit/a2ui-renderer";
import { STATUS_LABEL, type TaskStatus } from "@/lib/tasks";
import { kanbanCatalogDefinitions } from "./definitions";

const STATUS_STYLE: Record<TaskStatus, string> = {
  todo: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  in_progress: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
};

export const kanbanCatalog = createCatalog(
  kanbanCatalogDefinitions,
  {
    Metric: ({ props }) => (
      <div className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-700">
        <div className="text-xs text-zinc-500">{props.label}</div>
        <div className="text-xl font-semibold">{props.value}</div>
      </div>
    ),
    TaskCard: ({ props }) => {
      const status = (props.status in STATUS_LABEL ? props.status : "todo") as TaskStatus;
      return (
        <div className="rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-700">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">{props.title}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[status]}`}>
              {STATUS_LABEL[status]}
            </span>
          </div>
          {props.description ? (
            <p className="mt-1 text-sm text-zinc-500">{props.description}</p>
          ) : null}
        </div>
      );
    },
     ProgressBar: ({ props }) => {
        // On borne entre 0 et 100 : on ne fait jamais confiance aux données reçues.
        const percent = Math.max(0, Math.min(100, Number(props.percent) || 0));
        return (
          <div className="py-1">
            <div className="mb-1 flex justify-between text-xs text-zinc-500">
              <span>{props.label}</span>
              <span>{percent} %</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200
  dark:bg-zinc-700">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      },
  },
  { catalogId: "copilotkit://kanban-catalog", includeBasicCatalog: true },
);
