"use client";
import * as React from "react";
import { useComponentRegistry } from "./component-context";

export function useComponentUpdateActions() {
  const { 
    getComponent, 
    getComponentsByType, 
    getLatestComponent, 
    updateComponent, 
    deleteComponent 
  } = useComponentRegistry();

  // Helper function to get updated props for a component
  const getUpdatedProps = React.useCallback((type: string, updates: Record<string, unknown>) => {
    const latest = getLatestComponent(type);
    if (latest) {
      return { ...latest.props, ...updates };
    }
    return updates;
  }, [getLatestComponent]);

  const updateLastComponent = React.useCallback((type: string, updates: Record<string, unknown>) => {
    const latest = getLatestComponent(type);
    if (latest) {
      const mergedProps = { ...latest.props, ...updates };
      updateComponent({
        id: latest.id,
        type: "replace",
        newProps: mergedProps
      });
      return latest.id;
    }
    return null;
  }, [getLatestComponent, updateComponent]);

  const updateComponentById = React.useCallback((id: string, updates: Record<string, unknown>) => {
    const component = getComponent(id);
    if (component) {
      const mergedProps = { ...component.props, ...updates };
      updateComponent({
        id,
        type: "replace",
        newProps: mergedProps
      });
    }
  }, [getComponent, updateComponent]);

  const addToArray = React.useCallback((type: string, key: string, value: unknown) => {
    const latest = getLatestComponent(type);
    if (latest) {
      const currentArray = Array.isArray(latest.props[key]) ? latest.props[key] : [];
      const newArray = [...currentArray, value];
      updateComponent({
        id: latest.id,
        type: "replace",
        newProps: {
          ...latest.props,
          [key]: newArray
        }
      });
      return latest.id;
    }
    return null;
  }, [getLatestComponent, updateComponent]);

  const mergeObject = React.useCallback((type: string, key: string, value: Record<string, unknown>) => {
    const latest = getLatestComponent(type);
    if (latest) {
      const currentObject = latest.props[key] || {};
      const mergedObject = { ...currentObject, ...value };
      updateComponent({
        id: latest.id,
        type: "replace",
        newProps: {
          ...latest.props,
          [key]: mergedObject
        }
      });
      return latest.id;
    }
    return null;
  }, [getLatestComponent, updateComponent]);

  const replaceComponent = React.useCallback((id: string, newProps: Record<string, unknown>) => {
    updateComponent({
      id,
      type: "replace",
      newProps
    });
  }, [updateComponent]);

  const removeComponent = React.useCallback((id: string) => {
    deleteComponent(id);
  }, [deleteComponent]);

  return {
    updateLastComponent,
    updateComponentById,
    addToArray,
    mergeObject,
    replaceComponent,
    removeComponent,
    getComponent,
    getComponentsByType,
    getLatestComponent,
    getUpdatedProps
  };
}

// Tambo system prelude hook
export function useTamboComponentActions() {
  const actions = useComponentUpdateActions();
  
  return {
    // Component registry actions
    ...actions,
    
    // Helper functions for common update patterns
    addDataPoint: (type: string, data: unknown) => {
      return actions.addToArray(type, "data", data);
    },
    
    updateTitle: (type: string, title: string) => {
      return actions.updateLastComponent(type, { title });
    },
    
    addItem: (type: string, item: unknown) => {
      return actions.addToArray(type, "items", item);
    },
    
    updateQuery: (type: string, query: string) => {
      return actions.updateLastComponent(type, { query });
    },
    
    updateText: (type: string, text: string) => {
      return actions.updateLastComponent(type, { text });
    }
  };
}
