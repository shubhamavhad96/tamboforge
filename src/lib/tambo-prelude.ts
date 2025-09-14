// import { useTamboComponentActions } from "@/components/component-registry/update-actions";

/**
 * Tambo System Prelude
 * 
 * This provides the AI with component update capabilities and registry access.
 * The AI can use these functions to modify existing components instead of creating new ones.
 */
export function useTamboSystemPrelude() {
  // Component registry temporarily disabled
  return {
    // System information
    getSystemInfo: () => ({
      availableActions: [
        "Component registry temporarily disabled",
        "All components work as standalone components"
      ],
      supportedTypes: ["RagTable", "ClipboardButton", "Graph", "SmartChart", "AutoInsightsCard", "CompareChart", "WhatIfSlider", "AutoChart", "GestureChart", "FormChat", "VoiceInbox", "PieChart"],
      examples: [
        "Create a SmartChart with your data",
        "Use CompareChart to compare two datasets",
        "Try WhatIfSlider for interactive analysis",
        "AutoChart will automatically choose the best chart type"
      ]
    })
  };
}

// Export for use in components
// export { useTamboComponentActions };
