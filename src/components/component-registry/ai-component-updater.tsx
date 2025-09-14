"use client";
import * as React from "react";
import { useComponentRegistry } from "./component-context";

// This component is designed to be used by the AI to update components
// It works by re-rendering the component with updated props
export function AIComponentUpdater() {
  // This function can be called by the AI to trigger updates
  const triggerUpdate = React.useCallback(() => {
    // Trigger a global event that components can listen to
    window.dispatchEvent(new CustomEvent('componentUpdate'));
  }, []);

  // Expose the trigger function globally so the AI can call it
  React.useEffect(() => {
    (window as unknown as Record<string, unknown>).triggerComponentUpdate = triggerUpdate;
    return () => {
      delete (window as unknown as Record<string, unknown>).triggerComponentUpdate;
    };
  }, [triggerUpdate]);

  return null; // This component doesn't render anything
}

// Hook for components to get updated props
export function useUpdatedComponentProps(componentId: string) {
  const { getComponent } = useComponentRegistry();
  const [props, setProps] = React.useState(() => getComponent(componentId)?.props || {});
  const [version, setVersion] = React.useState(0);

  React.useEffect(() => {
    const component = getComponent(componentId);
    if (component && component.version !== version) {
      setProps(component.props);
      setVersion(component.version);
    }
  }, [componentId, getComponent, version]);

  return props;
}
