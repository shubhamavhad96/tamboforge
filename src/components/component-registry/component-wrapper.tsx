"use client";
import * as React from "react";
import { useComponentRegistry, ComponentInstance } from "./component-context";
import { globalRegistry } from "./global-registry";

interface ComponentWrapperProps {
  id: string;
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>;
  props: Record<string, unknown>;
  children?: React.ReactNode;
}

export function ComponentWrapper({ id, type, component: Component, props, children }: ComponentWrapperProps) {
  const { registerComponent } = useComponentRegistry();
  const [isRegistered, setIsRegistered] = React.useState(false);
  const [currentProps, setCurrentProps] = React.useState(props);

  // Register component only once on mount
  React.useEffect(() => {
    if (!isRegistered) {
      const instance: ComponentInstance = {
        id,
        type,
        props,
        timestamp: Date.now(),
        version: 1
      };
      registerComponent(instance);
      setIsRegistered(true);
    }
  }, [id, type, registerComponent, isRegistered]);

  // Listen for updates from global registry
  React.useEffect(() => {
    const unsubscribe = globalRegistry.subscribe(() => {
      const updatedComponent = globalRegistry.get(id);
      if (updatedComponent && updatedComponent.props !== currentProps) {
        setCurrentProps(updatedComponent.props);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [id, currentProps]);

  return <Component {...currentProps}>{children}</Component>;
}

// Higher-order component for easy wrapping
export function withComponentRegistry<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentType: string
) {
  return function RegisteredComponent(props: P & { componentId?: string }) {
    const { componentId, ...restProps } = props;
    const id = componentId || `${componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    return (
      <ComponentWrapper
        id={id}
        type={componentType}
        component={WrappedComponent}
        props={restProps}
      />
    );
  };
}
