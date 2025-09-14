"use client";
import * as React from "react";
import { globalRegistry } from "./global-registry";

export type ComponentInstance = {
  id: string;
  type: string;
  props: Record<string, unknown>;
  timestamp: number;
  version: number;
};

export type ComponentUpdate = {
  id: string;
  type: "update" | "delete" | "replace";
  props?: Record<string, unknown>;
  propDeltas?: Record<string, unknown>;
  newProps?: Record<string, unknown>;
};

type ComponentRegistryContextValue = {
  components: Map<string, ComponentInstance>;
  registerComponent: (instance: ComponentInstance) => void;
  updateComponent: (update: ComponentUpdate) => void;
  getComponent: (id: string) => ComponentInstance | undefined;
  getComponentsByType: (type: string) => ComponentInstance[];
  getLatestComponent: (type?: string) => ComponentInstance | undefined;
  deleteComponent: (id: string) => void;
  clearRegistry: () => void;
};

const ComponentRegistryContext = React.createContext<ComponentRegistryContextValue | null>(null);

export function useComponentRegistry() {
  const ctx = React.useContext(ComponentRegistryContext);
  if (!ctx) throw new Error("useComponentRegistry must be used within ComponentRegistryProvider");
  return ctx;
}

export function ComponentRegistryProvider({ children }: { children: React.ReactNode }) {
  const [components, setComponents] = React.useState<Map<string, ComponentInstance>>(new Map());

  const registerComponent = React.useCallback((instance: ComponentInstance) => {
    setComponents(prev => {
      const newMap = new Map(prev);
      newMap.set(instance.id, instance);
      return newMap;
    });
    // Also register in global registry
    globalRegistry.register(instance);
  }, []);

  const updateComponent = React.useCallback((update: ComponentUpdate) => {
    setComponents(prev => {
      const newMap = new Map(prev);
      const existing = newMap.get(update.id);
      
      if (!existing) return newMap;

      if (update.type === "delete") {
        newMap.delete(update.id);
      } else if (update.type === "replace" && update.newProps) {
        newMap.set(update.id, {
          ...existing,
          props: update.newProps,
          version: existing.version + 1,
          timestamp: Date.now()
        });
      } else if (update.type === "update") {
        const mergedProps = { ...existing.props };
        
        // Apply prop deltas
        if (update.propDeltas) {
          Object.entries(update.propDeltas).forEach(([key, value]) => {
            if (Array.isArray(mergedProps[key]) && Array.isArray(value)) {
              // Merge arrays
              mergedProps[key] = [...mergedProps[key], ...value];
            } else if (typeof mergedProps[key] === "object" && typeof value === "object" && value !== null) {
              // Merge objects
              mergedProps[key] = { ...mergedProps[key], ...value };
            } else {
              // Replace primitive values
              mergedProps[key] = value;
            }
          });
        }
        
        // Apply direct props
        if (update.props) {
          Object.assign(mergedProps, update.props);
        }

        newMap.set(update.id, {
          ...existing,
          props: mergedProps,
          version: existing.version + 1,
          timestamp: Date.now()
        });
      }
      
      return newMap;
    });
    // Also update in global registry
    globalRegistry.update(update);
  }, []);

  const getComponent = React.useCallback((id: string) => {
    return components.get(id);
  }, [components]);

  const getComponentsByType = React.useCallback((type: string) => {
    return Array.from(components.values()).filter(c => c.type === type);
  }, [components]);

  const getLatestComponent = React.useCallback((type?: string) => {
    const allComponents = Array.from(components.values());
    const filtered = type ? allComponents.filter(c => c.type === type) : allComponents;
    return filtered.sort((a, b) => b.timestamp - a.timestamp)[0];
  }, [components]);

  const deleteComponent = React.useCallback((id: string) => {
    setComponents(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
  }, []);

  const clearRegistry = React.useCallback(() => {
    setComponents(new Map());
  }, []);

  const value = React.useMemo(() => ({
    components,
    registerComponent,
    updateComponent,
    getComponent,
    getComponentsByType,
    getLatestComponent,
    deleteComponent,
    clearRegistry
  }), [components, registerComponent, updateComponent, getComponent, getComponentsByType, getLatestComponent, deleteComponent, clearRegistry]);

  return (
    <ComponentRegistryContext.Provider value={value}>
      {children}
    </ComponentRegistryContext.Provider>
  );
}
