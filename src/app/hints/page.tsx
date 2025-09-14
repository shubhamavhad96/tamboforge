"use client";
import { components } from "@/lib/tambo";
import ClipboardButton from "@/components/ClipboardButton";

function exampleFor(name: string) {
  switch (name) {
    case "RagTable": return `Show a RagTable for query "setup".`;
    case "ClipboardButton": return `Render a ClipboardButton with text: "Install done!".`;
    case "SmartChart": return `Show a SmartChart titled "Calories" with type "line", x: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], series: [{name:"kcal", values:[2100,1850,2020,2300,1950,2500,2200]}], xLabel: "Day", yLabel: "Calories (kcal)", goal: 2200, bands: [{from:1800,to:2400,label:"Healthy zone"}], valueFormat: "number", yTicks: 5`;
    case "PieChart": return `Render a PieChart titled "Expenses" with items: [{label:"Rent",value:1200},{label:"Food",value:450},{label:"Transport",value:120},{label:"Other",value:230}], valueFormat: "currency", currency: "USD", donut: true`;
    default: return `Render ${name} with valid props.`;
  }
}

export default function Page(){
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Prompt Hints</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {components.map(c => {
          const hint = exampleFor(c.name);
          return (
            <div key={c.name} className="p-4 border rounded-2xl space-y-2">
              <div className="font-semibold">{c.name}</div>
              <p className="text-sm opacity-80">{c.description}</p>
              <pre className="text-sm bg-black/5 dark:bg-white/5 p-2 rounded whitespace-pre-wrap break-words overflow-hidden">{hint}</pre>
              <ClipboardButton text={hint} />
            </div>
          );
        })}
      </div>
    </main>
  );
}
