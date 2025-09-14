"use client";
// import { withComponentRegistry } from "./component-registry/component-wrapper";
import SmartChart from "./SmartChart";
import AutoInsightsCard from "./AutoInsightsCard";

function AutoChart({
  title = "Auto Chart",
  data = [4, 8, 2, 10, 6, 12, 9],
  x = [] as string[],
  series = [] as { name: string; values: number[] }[],
  goal,
  showInsights = true,
  componentId,
}: {
  title?: string;
  data?: number[];
  x?: string[];
  series?: { name: string; values: number[] }[];
  goal?: number;
  showInsights?: boolean;
  componentId?: string;
}) {
  // Auto-detect chart type and generate labels
  const detectChartType = () => {
    const values = series.length > 0 ? series[0].values : data;
    
    // If we have x labels that look like dates
    if (x.length > 0 && x.some(label => /^\d{4}-\d{2}-\d{2}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/i.test(label))) {
      return "line";
    }
    
    // If we have categories or short labels
    if (x.length > 0 && x.length <= 12) {
      return "bar";
    }
    
    // If we have many data points
    if (values.length > 10) {
      return "sparkline";
    }
    
    // Default to line
    return "line";
  };

  const detectLabels = () => {
    if (x.length > 0) return x;
    
    const values = series.length > 0 ? series[0].values : data;
    const n = values.length;
    
    // Generate smart labels based on data
    if (n <= 7) {
      return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].slice(0, n);
    } else if (n <= 12) {
      return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].slice(0, n);
    } else {
      return Array.from({ length: n }, (_, i) => `Day ${i + 1}`);
    }
  };

  const detectSeries = () => {
    if (series.length > 0) return series;
    
    // Create a single series from data
    return [{
      name: "Data",
      values: data
    }];
  };

  const chartType = detectChartType();
  const labels = detectLabels();
  const chartSeries = detectSeries();
  const primaryValues = chartSeries[0].values;

  // Auto-detect anomalies for line charts
  const shouldShowAnomalies = chartType === "line" && primaryValues.length > 5;
  
  // Auto-detect forecast for line charts with enough data
  const shouldShowForecast = chartType === "line" && primaryValues.length > 6;

  return (
    <div className="space-y-4">
      {/* Auto-generated SmartChart */}
      <SmartChart
        title={title}
        type={chartType}
        x={labels}
        series={chartSeries}
        goal={goal}
        anomalies={shouldShowAnomalies}
        forecastPoints={shouldShowForecast ? 3 : 0}
      />

      {/* Auto-generated insights */}
      {showInsights && (
        <AutoInsightsCard
          title={`${title} Insights`}
          values={primaryValues}
          goal={goal}
          componentId={`${componentId}-insights`}
        />
      )}

      {/* Chart type explanation */}
      <div className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-800 p-2 rounded">
        <span className="font-medium">Auto-detected:</span> {chartType} chart
        {shouldShowAnomalies && " with anomaly detection"}
        {shouldShowForecast && " with 3-point forecast"}
        {chartType === "sparkline" && " (optimized for many data points)"}
      </div>
    </div>
  );
}

export default AutoChart;
