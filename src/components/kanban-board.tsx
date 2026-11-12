"use client";

import { useState } from "react";
import { COLUMNS, type Task, type TaskStatus } from "@/lib/tasks";

interface KanbanBoardProps {
  tasks: Task[];
  onChange: (tasks: Task[]) => void;
  isAgentRunning: boolean;
}

/** Le tableau : affiche les tâches et renvoie la liste modifiée à onChange. */
export function KanbanBoard({ tasks, onChange, isAgentRunning }: KanbanBoardProps) {
  const move = (task: Task, status: TaskStatus) =>
    onChange(tasks.map((t) => (t.id === task.id ? { ...t, status } : t)));
  const remove = (task: Task) => onChange(tasks.filter((t) => t.id !== task.id));
  const add = (title: string, status: TaskStatus) =>
    onChange([...tasks, { id: crypto.randomUUID(), title, description: "", status }]);

  return (
    <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map((column, index) => {
        const columnTasks = tasks.filter((t) => t.status === column.status);
        return (
          <section
            key={column.status}
            className="flex min-h-0 flex-col rounded-xl bg-zinc-100 p-3 dark:bg-zinc-900"
          >
            <header className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{column.label}</h2>
              <span className="text-sm text-zinc-500">{columnTasks.length}</span>
            </header>

            <ul className="flex flex-1 flex-col gap-2 overflow-y-auto">
              {columnTasks.map((task) => (
                <li
                  key={task.id}
                  className="rounded-lg border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-800"
                >
                  <div className="font-medium">{task.title}</div>
                  {task.description ? (
                    <p className="mt-1 text-sm text-zinc-500">{task.description}</p>
                  ) : null}
                  <div className="mt-2 flex gap-1 text-xs">
                    {index > 0 && (
                      <CardButton
                        label={`← ${COLUMNS[index - 1].label}`}
                        onClick={() => move(task, COLUMNS[index - 1].status)}
                        disabled={isAgentRunning}
                      />
                    )}
                    {index < COLUMNS.length - 1 && (
                      <CardButton
                        label={`${COLUMNS[index + 1].label} →`}
                        onClick={() => move(task, COLUMNS[index + 1].status)}
                        disabled={isAgentRunning}
                      />
                    )}
                    <CardButton
                      label="Supprimer"
                      onClick={() => remove(task)}
                      disabled={isAgentRunning}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <AddTask
              onAdd={(title) => add(title, column.status)}
              disabled={isAgentRunning}
            />
          </section>
        );
      })}
    </div>
  );
}

function CardButton(props: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      className="rounded px-2 py-1 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-700"
    >
      {props.label}
    </button>
  );
}

function AddTask({ onAdd, disabled }: { onAdd: (title: string) => void; disabled: boolean }) {
  const [title, setTitle] = useState("");
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd(title.trim());
        setTitle("");
      }}
    >
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nouvelle tâche"
        disabled={disabled}
        className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-800"
      />
      <button
        type="submit"
        disabled={disabled || !title.trim()}
        className="rounded-md bg-zinc-900 px-3 py-1 text-sm text-white disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
      >
        Ajouter
      </button>
    </form>
  );
}
