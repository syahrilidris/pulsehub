"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const COLORS = [
  { hex: "#6366F1", name: "Indigo" },
  { hex: "#22C55E", name: "Green" },
  { hex: "#0EA5E9", name: "Sky" },
  { hex: "#F59E0B", name: "Amber" },
  { hex: "#F43F5E", name: "Rose" },
  { hex: "#A855F7", name: "Purple" },
  { hex: "#14B8A6", name: "Teal" },
];

export function ColorPicker({ name, defaultValue }: { name: string; defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-medium text-muted-foreground">Colour</legend>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {COLORS.map((c) => (
          <button
            key={c.hex}
            type="button"
            role="radio"
            aria-checked={value === c.hex}
            aria-label={c.name}
            onClick={() => setValue(c.hex)}
            className="grid size-8 place-items-center rounded-full ring-offset-2 ring-offset-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ background: c.hex }}
          >
            {value === c.hex && <Check className="size-4 text-white" strokeWidth={3} aria-hidden />}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
