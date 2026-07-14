"use client";

import React, { useMemo, useState } from "react";
import { SHAPES, shapesByCategory, VISIO } from "@/lib/diagram/shapes";
import type { ShapeCategory } from "@/lib/diagram/types";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShapeIcon, type IconName } from "./ShapeIcon";

const CATEGORIES: { id: ShapeCategory; label: string; icon: string }[] = [
  { id: "generic", label: "Generic", icon: "▢" },
  { id: "security", label: "Security / SIEM", icon: "🛡" },
  { id: "network", label: "Network", icon: "🌐" },
  { id: "vendor", label: "Vendor", icon: "🏷" },
  { id: "azure", label: "Azure", icon: "☁" },
];

export interface ShapePaletteProps {
  onPick?: (shapeId: string) => void;
  onDragStart?: (shapeId: string, e: React.DragEvent) => void;
  className?: string;
}

export function ShapePalette({ onPick, onDragStart, className }: ShapePaletteProps) {
  const [active, setActive] = useState<ShapeCategory>("generic");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    if (query.trim()) {
      const q = query.toLowerCase();
      return SHAPES.filter((s) =>
        s.label.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.includes(q))
      );
    }
    return shapesByCategory(active);
  }, [active, query]);

  return (
    <div className={cn("flex h-full flex-col bg-card border-r", className)}>
      <div className="p-3 border-b space-y-2">
        <div className="text-sm font-semibold tracking-tight">Shapes</div>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search shapes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-8 pl-7 text-xs"
          />
        </div>
      </div>
      {!query && (
        <div className="flex border-b">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={cn(
                "flex-1 px-1 py-2 text-[10px] font-medium transition-colors",
                active === c.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-muted"
              )}
              title={c.label}
            >
              <span className="block text-base leading-none">{c.icon}</span>
              <span className="mt-1 block truncate">{c.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      )}
      <ScrollArea className="flex-1">
        <div className="grid grid-cols-2 gap-2 p-2">
          {list.map((s) => {
            const iconName = (s.icon as unknown as IconName) ?? "server";
            return (
              <button
                key={s.id}
                draggable
                onDragStart={(e) => onDragStart?.(s.id, e)}
                onClick={() => onPick?.(s.id)}
                className="group flex flex-col items-center gap-1 rounded-md border border-border bg-background p-2 text-center transition-all hover:border-primary hover:shadow-sm"
                title={s.label}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded"
                  style={{ background: s.fill, border: `1.5px solid ${s.stroke}` }}
                >
                  <ShapeIcon name={iconName} size={22} color={s.stroke} />
                </div>
                <span className="text-[10px] leading-tight text-foreground line-clamp-2">{s.label}</span>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

export default ShapePalette;
