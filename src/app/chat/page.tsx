"use client";
import { Suspense } from "react";

import { MessageThreadFull } from "@/components/tambo/message-thread-full";
import { useMcpServers } from "@/components/tambo/mcp-config-modal";
import { components, tools } from "@/lib/tambo";
import { TamboProvider } from "@tambo-ai/react";
import { TamboMcpProvider } from "@tambo-ai/react/mcp";
import MetricsBadge from "@/components/MetricsBadge";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ThreadPersistence } from "@/components/tambo/thread-persistence";
import { ThreadUrlSync } from "@/components/tambo/thread-url-sync";
import { TraceProvider } from "@/components/trace/trace-context";
import TracePanel from "@/components/trace/trace-panel";
// import { ComponentRegistryProvider } from "@/components/component-registry/component-context";
// import { ComponentDebugger } from "@/components/component-registry/component-debugger";
// import { AIComponentUpdater } from "@/components/component-registry/ai-component-updater";
// import { AIUpdateSystem } from "@/components/component-registry/ai-update-system";

function ClearStorageButton() {
  const handleClear = () => {
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    
    // Clear cookies
    document.cookie.split(";").forEach(cookie => {
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
      document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    });
    
    // Force reload with cache busting
    window.location.href = window.location.href + '?t=' + Date.now();
  };

  return (
    <button 
      onClick={handleClear}
      className="fixed top-20 right-4 px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 z-50"
    >
      Clear ALL Cache & Restart
    </button>
  );
}

export default function Home() {
  // Load MCP server configurations
  const mcpServers = useMcpServers();

  return (
    <div className="h-screen flex flex-col overflow-hidden relative">
      {(() => {
        const apiKey = process.env.NEXT_PUBLIC_TAMBO_API_KEY;
        const looksPlaceholder = !apiKey || /^(YOUR_|api-key-here)/i.test(apiKey);
        return !looksPlaceholder;
      })() ? (
        <TamboProvider
          apiKey={process.env.NEXT_PUBLIC_TAMBO_API_KEY!}
          components={components}
          tools={tools}
          tamboUrl={process.env.NEXT_PUBLIC_TAMBO_URL}
        >
          <TraceProvider>
            <TamboMcpProvider mcpServers={mcpServers}>
                <div className="w-full max-w-4xl mx-auto">
                  <ThreadPersistence contextKey="tambo-template" />
                  <Suspense fallback={<div>Loading...</div>}>
                    <ThreadUrlSync contextKey="tambo-template" />
                  </Suspense>
                  <ErrorBoundary>
                    <MessageThreadFull contextKey="tambo-template" />
                  </ErrorBoundary>
                  <ClearStorageButton />
                  {/* <ComponentDebugger />
                  <AIComponentUpdater />
                  <AIUpdateSystem /> */}
                  <div className="text-sm opacity-70 mt-2 space-y-1">
                    <p>Try these chart prompts with detailed explanations:</p>
                    <div className="grid grid-cols-1 gap-2 text-xs">
                      <div>
                        <strong>Sales Analysis:</strong> <em>&quot;Show me Q4 sales data with goal 15000 USD and explain what the performance means&quot;</em>
                      </div>
                      <div>
                        <strong>Team Comparison:</strong> <em>&quot;Create a comparison chart of Team A vs Team B performance and analyze the results&quot;</em>
                      </div>
                      <div>
                        <strong>Revenue Trends:</strong> <em>&quot;Display monthly revenue data [12000,15000,18000,16000,22000] and provide insights about growth patterns&quot;</em>
                      </div>
                      <div>
                        <strong>KPI Dashboard:</strong> <em>&quot;Build a chart showing key performance metrics with target goals and explain what each indicator means&quot;</em>
                      </div>
                    </div>
                  </div>
                </div>
              </TamboMcpProvider>
              <TracePanel />
          </TraceProvider>
          <MetricsBadge />
        </TamboProvider>
      ) : (
        <div className="w-full max-w-4xl mx-auto p-4">
          {/* Intentionally minimal to avoid banners */}
        </div>
      )}
    </div>
  );
}
