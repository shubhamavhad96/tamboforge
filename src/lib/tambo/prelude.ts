import { components } from "../tambo";

function zodToShape(schema: unknown): string {
  return schema?.toString ? schema.toString() : "object";
}

export const modelPrelude = components.map(c =>
  `Component ${c.name}: ${c.description}. Props: ${zodToShape(c.propsSchema)}.`
).join("\n");
