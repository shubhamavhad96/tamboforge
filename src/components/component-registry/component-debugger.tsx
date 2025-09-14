"use client";
import * as React from "react";
import { useComponentRegistry } from "./component-context";

export function ComponentDebugger() {
  const { components, clearRegistry } = useComponentRegistry();
  const [open, setOpen] = React.useState(false);

  const componentList = Array.from(components.values()).sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="fixed top-20 right-4 z-40">
      <button 
        onClick={() => setOpen(!open)}
        className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
      >
        Components ({componentList.length})
      </button>
      
      {open && (
        <div className="mt-2 w-80 max-h-96 overflow-auto rounded-xl border bg-white/95 dark:bg-black/80 backdrop-blur shadow-lg">
          <div className="flex items-center justify-between px-3 py-2 border-b">
            <div className="font-medium">Component Registry</div>
            <button 
              onClick={clearRegistry}
              className="text-xs opacity-70 hover:opacity-100"
            >
              Clear All
            </button>
          </div>
          
          <div className="p-3 space-y-2">
            {componentList.length === 0 ? (
              <div className="text-sm opacity-60">No components registered</div>
            ) : (
              componentList.map((comp) => (
                <div key={comp.id} className="p-2 border rounded text-xs">
                  <div className="font-medium">{comp.type} v{comp.version}</div>
                  <div className="text-xs opacity-60">ID: {comp.id}</div>
                  <div className="text-xs opacity-60">
                    {new Date(comp.timestamp).toLocaleTimeString()}
                  </div>
                  <details className="mt-1">
                    <summary className="cursor-pointer text-xs">Props</summary>
                    <pre className="mt-1 text-xs bg-black/5 dark:bg-white/10 p-2 rounded overflow-auto">
                      {JSON.stringify(comp.props, null, 2)}
                    </pre>
                  </details>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
