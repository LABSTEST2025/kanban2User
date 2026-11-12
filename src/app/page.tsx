"use client";

import { CopilotChat, useAgent } from "@copilotkit/react-core/v2";
import { KanbanBoard } from "@/components/kanban-board";
import type { Task } from "@/lib/tasks";

export default function HomePage() {
  // L'état du tableau vit dans l'agent : on le lit et on l'écrit ici.
  const { agent } = useAgent();
  const tasks = ((agent.state as { tasks?: Task[] } | undefined)?.tasks ?? []) as Task[];

  return (
    <div className="flex h-full flex-col md:flex-row">
      <aside className="flex h-1/2 flex-col border-zinc-200 md:h-full md:w-[380px] md:border-r dark:border-zinc-800">
        <h1 className="px-4 pt-4 text-lg font-semibold">Kanban A2User</h1>
        <div className="min-h-0 flex-1">
          <CopilotChat />
        </div>
      </aside>

      <main className="min-h-0 flex-1 overflow-auto p-4">
        <KanbanBoard
          tasks={tasks}
          onChange={(updated) => agent.setState({ ...agent.state, tasks: updated })}
          isAgentRunning={agent.isRunning}
        />
      </main>
    </div>
  );
}
