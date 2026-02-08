"use client";

import { useSyncExternalStore } from "react";
import { TamboProvider } from "@tambo-ai/react";
import { TamboMcpProvider } from "@tambo-ai/react/mcp";

import { useMcpServers } from "@/components/tambo/mcp-config-modal";
import { MessageThreadFull } from "@/components/tambo/message-thread-full";
import ComponentsCanvas from "@/components/ui/components-canvas";
import { InteractableCanvasDetails } from "@/components/ui/interactable-canvas-details";
import { InteractableTabs } from "@/components/ui/interactable-tabs";
import * as tambo from "@/lib/tambo";

/* ---------------- CONTEXT KEY HANDLING ---------------- */

const STORAGE_KEY = "tambo-demo-context-key";

function getContextKey(): string {
  let key = localStorage.getItem(STORAGE_KEY);

  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, key);
  }

  return key;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

/**
 * Stable client-only context key.
 * Prevents hydration mismatch and ensures thread isolation.
 */
function useContextKey(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => getContextKey(),
    () => null, // SSR snapshot
  );
}

/* ---------------- PAGE ---------------- */

export default function Home() {
  const mcpServers = useMcpServers();
  const contextKey = useContextKey();

  // Prevent rendering until client-side contextKey exists
  if (!contextKey) {
    return null;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden relative">
      <TamboProvider
        apiKey={process.env.NEXT_PUBLIC_TAMBO_API_KEY!}
        tamboUrl={process.env.NEXT_PUBLIC_TAMBO_URL!}
        components={(tambo as any).components}
        tools={tambo.tools}
        mcpServers={mcpServers}
        contextKey={contextKey}
      >
        <TamboMcpProvider>
          <div className="flex h-full overflow-hidden">
            {/* Chat thread */}
            <div className="flex-1 overflow-hidden">
              <MessageThreadFull />
            </div>

            {/* Right-side canvas */}
            <div className="hidden md:flex md:w-[60%] flex-col overflow-auto border-l border-zinc-200">
              <InteractableTabs interactableId="Tabs" />
              <InteractableCanvasDetails interactableId="CanvasDetails" />
              <ComponentsCanvas className="flex-1" />
            </div>
          </div>
        </TamboMcpProvider>
      </TamboProvider>
    </div>
  );
}
