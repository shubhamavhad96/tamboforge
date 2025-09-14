"use client";
import { ComponentInstance } from "./component-context";

// Global registry that the AI can access
class GlobalComponentRegistry {
  private components = new Map<string, ComponentInstance>();
  private listeners = new Set<() => void>();

  register(instance: ComponentInstance) {
    this.components.set(instance.id, instance);
    this.notifyListeners();
  }

  update(update: { id: string; type: "update" | "delete" | "replace"; props?: Record<string, unknown>; propDeltas?: Record<string, unknown>; newProps?: Record<string, unknown> }) {
    const existing = this.components.get(update.id);
    if (!existing) return;

    if (update.type === "delete") {
      this.components.delete(update.id);
    } else if (update.type === "replace" && update.newProps) {
      this.components.set(update.id, {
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
            mergedProps[key] = [...mergedProps[key], ...value];
          } else if (typeof mergedProps[key] === "object" && typeof value === "object" && value !== null) {
            mergedProps[key] = { ...mergedProps[key], ...value };
          } else {
            mergedProps[key] = value;
          }
        });
      }
      
      // Apply direct props
      if (update.props) {
        Object.assign(mergedProps, update.props);
      }

      this.components.set(update.id, {
        ...existing,
        props: mergedProps,
        version: existing.version + 1,
        timestamp: Date.now()
      });
    }
    
    this.notifyListeners();
  }

  get(id: string) {
    return this.components.get(id);
  }

  getByType(type: string) {
    return Array.from(this.components.values()).filter(c => c.type === type);
  }

  getLatest(type?: string) {
    const allComponents = Array.from(this.components.values());
    const filtered = type ? allComponents.filter(c => c.type === type) : allComponents;
    return filtered.sort((a, b) => b.timestamp - a.timestamp)[0];
  }

  getAll() {
    return Array.from(this.components.values());
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener());
  }
}

// Global instance
export const globalRegistry = new GlobalComponentRegistry();

// Make it available globally for the AI
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).componentRegistry = globalRegistry;
}
