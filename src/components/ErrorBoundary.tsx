"use client";
import React from "react";

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; msg?: string }> {
  constructor(props: { children: React.ReactNode }) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError(error: Error) { return { hasError: true, msg: String(error) }; }
  componentDidCatch(error: Error) { console.error("Render error:", error); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 border rounded-2xl text-sm text-red-600 dark:text-red-400 bg-red-50/50 dark:bg-red-900/10">
          <b>Something went wrong rendering a component.</b>
          <div className="mt-1">{this.state.msg}</div>
        </div>
      );
    }
    return this.props.children;
  }
}
