"use client";

import { CopilotKit } from "@copilotkit/react-core/v2";
import { kanbanCatalog } from "@/a2ui/catalog";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CopilotKit
      runtimeUrl="/api/copilotkit"
      useSingleEndpoint={false}
      a2ui={{ catalog: kanbanCatalog }}
    >
      {children}
    </CopilotKit>
  );
}
