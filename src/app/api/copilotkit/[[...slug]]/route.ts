/**
 * Runtime CopilotKit, auto-hébergé dans Next.js (aucun service hébergé).
 *
 * Il relaie le chat vers l'agent Python (AG-UI sur AGENT_URL) et active le
 * middleware A2UI, qui repère les surfaces renvoyées par les outils de l'agent.
 */
import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  InMemoryAgentRunner,
  createCopilotEndpoint,
} from "@copilotkit/runtime/v2";
import { handle } from "hono/vercel";

const runtime = new CopilotRuntime({
  agents: {
    default: new HttpAgent({
      url: process.env.AGENT_URL || "http://localhost:8123/",
    }),
  },
  runner: new InMemoryAgentRunner(),
  // L'agent construit ses surfaces lui-même (outil show_board_summary) :
  // pas besoin que le middleware injecte son outil render_a2ui générique.
  a2ui: { injectA2UITool: false },
});

const app = createCopilotEndpoint({ runtime, basePath: "/api/copilotkit" });

export const GET = handle(app);
export const POST = handle(app);
