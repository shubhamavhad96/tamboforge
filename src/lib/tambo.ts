/**
 * @file tambo.ts
 * @description Central configuration file for Tambo components and tools
 *
 * This file serves as the central place to register your Tambo components and tools.
 * It exports arrays that will be used by the TamboProvider.
 *
 * Read more about Tambo at https://tambo.co/docs
 */

import { Graph, graphSchema } from "@/components/tambo/graph";
import {
  getCountryPopulations,
  getGlobalPopulationTrend,
} from "@/services/population-stats";
import type { TamboComponent } from "@tambo-ai/react";
import { TamboTool } from "@tambo-ai/react";
import { z } from "zod";
import RagTable from "@/components/RagTable";
import ClipboardButton from "@/components/ClipboardButton";
import SmartChart from "@/components/SmartChart";
import PieChart from "@/components/PieChart";
import AutoInsightsCard from "@/components/AutoInsightsCard";
import CompareChart from "@/components/CompareChart";
import WhatIfSlider from "@/components/WhatIfSlider";
import AutoChart from "@/components/AutoChart";
import GestureChart from "@/components/GestureChart";
import FormChat from "@/components/FormChat";
import VoiceInbox from "@/components/VoiceInbox";

/**
 * tools
 *
 * This array contains all the Tambo tools that are registered for use within the application.
 * Each tool is defined with its name, description, and expected props. The tools
 * can be controlled by AI to dynamically fetch data based on user interactions.
 */

export const tools: TamboTool[] = [
  {
    name: "countryPopulation",
    description:
      "A tool to get population statistics by country with advanced filtering options",
    tool: getCountryPopulations,
    toolSchema: z
      .function()
      .args(
        z
          .object({
            continent: z.string().optional(),
            sortBy: z.enum(["population", "growthRate"]).optional(),
            limit: z.number().optional(),
            order: z.enum(["asc", "desc"]).optional(),
          })
          .optional()
      )
      .returns(
        z.array(
          z.object({
            countryCode: z.string(),
            countryName: z.string(),
            continent: z.enum([
              "Asia",
              "Africa",
              "Europe",
              "North America",
              "South America",
              "Oceania",
            ]),
            population: z.number(),
            year: z.number(),
            growthRate: z.number(),
          })
        )
      ),
  },
  {
    name: "globalPopulation",
    description:
      "A tool to get global population trends with optional year range filtering",
    tool: getGlobalPopulationTrend,
    toolSchema: z
      .function()
      .args(
        z
          .object({
            startYear: z.number().optional(),
            endYear: z.number().optional(),
          })
          .optional()
      )
      .returns(
        z.array(
          z.object({
            year: z.number(),
            population: z.number(),
            growthRate: z.number(),
          })
        )
      ),
  },
  // Add more tools here
];

/**
 * components
 *
 * This array contains all the Tambo components that are registered for use within the application.
 * Each component is defined with its name, description, and expected props. The components
 * can be controlled by AI to dynamically render UI elements based on user interactions.
 */

export const components: TamboComponent[] = [
  {
    name: "Graph",
    description:
      "A component that renders various types of charts (bar, line, pie) using Recharts. Supports customizable data visualization with labels, datasets, and styling options.",
    component: Graph,
    propsSchema: graphSchema,
  },
  {
    name: "RagTable",
    description: "Search local docs and display top matches in a table.",
    component: RagTable,
    propsSchema: z.object({ query: z.string().min(1, "query is required") }),
  },
  {
    name: "ClipboardButton",
    description: "Copy provided text to the user's clipboard.",
    component: ClipboardButton,
    propsSchema: z.object({ text: z.string().default("") }),
  },
  // High-impact chart components
  {
    name: "SmartChart",
    description: "Line/bar/sparkline with axes, ticks, grid, goal, bands, forecast, anomalies.",
    component: SmartChart,
    propsSchema: z.object({
      title: z.string().default("Sample Data"),
      type: z.enum(["line", "bar", "sparkline"]).default("line"),
      x: z.array(z.string()).default([]),
      series: z.array(z.object({
        name: z.string(),
        values: z.array(z.number()).min(1)
      })).min(1),
      goal: z.number().optional(),
      bands: z.array(z.object({ from: z.number(), to: z.number(), label: z.string().optional() })).default([]),
      forecastPoints: z.number().min(0).max(12).default(0),
      anomalies: z.boolean().default(false),
      xLabel: z.string().default(""),
      yLabel: z.string().default(""),
      valueFormat: z.enum(["number","currency","percent"]).default("number"),
      currency: z.string().default("USD"),
      yTicks: z.number().min(2).max(8).default(4),
      yMax: z.number().optional(),
      showGrid: z.boolean().default(true)
    })
  },
  {
    name: "PieChart",
    description: "Pie/Donut chart with legend and formatted values.",
    component: PieChart,
    propsSchema: z.object({
      title: z.string().default("Breakdown"),
      items: z.array(z.object({ label: z.string(), value: z.number(), color: z.string().optional() })).min(1),
      donut: z.boolean().default(false),
      valueFormat: z.enum(["number","currency","percent"]).default("number"),
      currency: z.string().default("USD"),
      showLegend: z.boolean().default(true)
    })
  },
  {
    name: "AutoInsightsCard",
    description: "Automatically generates narrative insights and statistics for numeric data series.",
    component: AutoInsightsCard,
    propsSchema: z.object({
      title: z.string().default("Insights"),
      values: z.array(z.number()).default([]),
      goal: z.number().optional()
    })
  },
  {
    name: "CompareChart",
    description: "Compare two data series with delta analysis and visual comparison.",
    component: CompareChart,
    propsSchema: z.object({
      title: z.string().default("A vs B Comparison"),
      x: z.array(z.string()).default([]),
      a: z.object({
        name: z.string(),
        values: z.array(z.number())
      }).default({ name: "A", values: [10, 15, 8, 12] }),
      b: z.object({
        name: z.string(),
        values: z.array(z.number())
      }).default({ name: "B", values: [8, 12, 10, 14] }),
      showDelta: z.boolean().default(true),
      description: z.string().default("")
    })
  },
  {
    name: "WhatIfSlider",
    description: "Interactive what-if analysis with slider to test different scenarios and see real-time impact.",
    component: WhatIfSlider,
    propsSchema: z.object({
      title: z.string().default("What-If Analysis"),
      base: z.array(z.number()).min(1),
      factorStart: z.number().default(1.0),
      min: z.number().default(0.8),
      max: z.number().default(1.2),
      step: z.number().default(0.05),
      affectedPoints: z.number().default(3),
      unit: z.string().default("")
    })
  },
  {
    name: "AutoChart",
    description: "Intelligently chooses chart type and generates insights automatically based on data characteristics.",
    component: AutoChart,
    propsSchema: z.object({
      title: z.string().default("Auto Chart"),
      data: z.array(z.number()).default([4, 8, 2, 10, 6, 12, 9]),
      x: z.array(z.string()).default([]),
      series: z.array(z.object({
        name: z.string(),
        values: z.array(z.number())
      })).default([]),
      goal: z.number().optional(),
      showInsights: z.boolean().default(true)
    })
  },
  {
    name: "GestureChart",
    description: "Manual-controlled chart with zoom, pan, and chart type switching. Previously gesture-controlled, now uses button controls.",
    component: GestureChart,
    propsSchema: z.object({
      title: z.string().default("Manual-Controlled Chart"),
      type: z.enum(["line", "bar", "sparkline"]).default("line"),
      x: z.array(z.string()).default([]),
      series: z.array(z.object({
        name: z.string(),
        values: z.array(z.number())
      })).default([{ name: "Series", values: [4, 8, 2, 10, 6, 12, 8] }]),
      unit: z.string().default(""),
      goal: z.number().optional(),
      bands: z.array(z.object({
        from: z.number(),
        to: z.number(),
        label: z.string().optional()
      })).default([]),
      forecastPoints: z.number().min(0).max(12).default(0),
      anomalies: z.boolean().default(false),
      description: z.string().default("")
    })
  },
  {
    name: "FormChat",
    description: "Conversational form filling with step-by-step questions, live summary card, and confidence meters per field.",
    component: FormChat,
    propsSchema: z.object({
      title: z.string().default("Conversational Form"),
      description: z.string().default("Let's fill out this form step by step through conversation"),
      fields: z.array(z.object({
        id: z.string(),
        label: z.string(),
        type: z.enum(["text", "email", "number", "date", "select", "textarea"]),
        required: z.boolean().default(false),
        validation: z.function().optional(),
        options: z.array(z.string()).optional(),
        placeholder: z.string().optional(),
        description: z.string().optional()
      })).default([
        {
          id: "name",
          label: "Full Name",
          type: "text",
          required: true,
          placeholder: "Enter your full name"
        },
        {
          id: "email",
          label: "Email Address",
          type: "email",
          required: true,
          placeholder: "Enter your email address"
        },
        {
          id: "phone",
          label: "Phone Number",
          type: "text",
          required: true,
          placeholder: "Enter your phone number"
        }
      ])
    })
  },
  {
    name: "VoiceInbox",
    description: "Upload meeting audio to get speaker-labeled transcript, action items, and calendar export with ICS download.",
    component: VoiceInbox,
    propsSchema: z.object({
      title: z.string().default("Voice Inbox"),
      description: z.string().default("Upload meeting audio to get speaker-labeled transcript, action items, and calendar export")
    })
  },
  // Add more components here
];
