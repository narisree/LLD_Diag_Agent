"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Copy } from "lucide-react";
import type { DiagramNode, DiagramEdge, EdgeKind, EdgeEnd } from "@/lib/diagram/types";
import { SHAPES } from "@/lib/diagram/shapes";

export interface SelectedInfo {
  kind: "node" | "edge" | "none";
  id?: string;
  node?: DiagramNode;
  edge?: DiagramEdge;
}

export interface PropertiesPanelProps {
  selected: SelectedInfo;
  onUpdateNode?: (id: string, patch: Partial<DiagramNode>) => void;
  onUpdateEdge?: (id: string, patch: Partial<DiagramEdge>) => void;
  onDeleteNode?: (id: string) => void;
  onDeleteEdge?: (id: string) => void;
  onDuplicateNode?: (id: string) => void;
  className?: string;
}

const EDGE_KINDS: EdgeKind[] = ["solid", "dashed", "dotted"];
const EDGE_ENDS: EdgeEnd[] = ["none", "arrow", "open-arrow", "diamond"];

const COLOR_PRESETS = [
  { name: "Visio Blue",   fill: "#D6E5F4", stroke: "#2F5597" },
  { name: "Gray",         fill: "#E7E6E6", stroke: "#595959" },
  { name: "Green",        fill: "#E2EFDA", stroke: "#548235" },
  { name: "Orange",       fill: "#FCE4D6", stroke: "#C65911" },
  { name: "Red",          fill: "#FBE5E1", stroke: "#C00000" },
  { name: "Purple",       fill: "#E6DAF0", stroke: "#7030A0" },
  { name: "Teal",         fill: "#D9F0EE", stroke: "#1F8A8A" },
  { name: "Yellow",       fill: "#FFF2CC", stroke: "#BF9000" },
];

export function PropertiesPanel({
  selected,
  onUpdateNode,
  onUpdateEdge,
  onDeleteNode,
  onDeleteEdge,
  onDuplicateNode,
  className,
}: PropertiesPanelProps) {
  if (selected.kind === "none" || (!selected.node && !selected.edge)) {
    return (
      <div className={cn("flex flex-col bg-card border-l p-4 text-sm text-muted-foreground", className)}>
        <div className="font-semibold text-foreground mb-2">Properties</div>
        <div className="text-xs">Select a node or edge to edit its properties.</div>
        <Separator className="my-4" />
        <div className="text-xs space-y-2">
          <div className="font-medium text-foreground">Tips</div>
          <ul className="list-disc pl-4 space-y-1">
            <li>Drag shapes from the left palette.</li>
            <li>Drag from a node's edge to create a connector.</li>
            <li>Double-click a label to edit.</li>
            <li>Press Delete to remove selection.</li>
            <li>Ctrl/Cmd+Z to undo, Ctrl/Cmd+Shift+Z to redo.</li>
          </ul>
        </div>
      </div>
    );
  }

  if (selected.kind === "node" && selected.node) {
    const n = selected.node;
    return (
      <div className={cn("flex flex-col bg-card border-l", className)}>
        <div className="p-3 border-b">
          <div className="text-sm font-semibold">Node Properties</div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{n.id}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <div className="space-y-1">
            <Label htmlFor="np-label" className="text-xs">Label</Label>
            <Input id="np-label" value={n.label}
              onChange={(e) => onUpdateNode?.(n.id, { label: e.target.value })}
              className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="np-sub" className="text-xs">Sublabel</Label>
            <Input id="np-sub" value={n.sublabel ?? ""}
              onChange={(e) => onUpdateNode?.(n.id, { sublabel: e.target.value })}
              className="h-8 text-xs" placeholder="e.g. DMZ, prod, us-east-1" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Shape type</Label>
            <Select value={n.shapeId} onValueChange={(v) => onUpdateNode?.(n.id, { shapeId: v })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-72">
                {SHAPES.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-xs">
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Width</Label>
              <Input type="number" value={n.width}
                onChange={(e) => onUpdateNode?.(n.id, { width: Math.max(40, +e.target.value || 0) })}
                className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Height</Label>
              <Input type="number" value={n.height}
                onChange={(e) => onUpdateNode?.(n.id, { height: Math.max(40, +e.target.value || 0) })}
                className="h-8 text-xs" />
            </div>
          </div>
          <Separator />
          <div className="space-y-1.5">
            <Label className="text-xs">Color preset</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {COLOR_PRESETS.map((p) => (
                <button key={p.name} title={p.name}
                  onClick={() => onUpdateNode?.(n.id, { fill: p.fill, stroke: p.stroke })}
                  className="h-7 rounded border border-border"
                  style={{ background: p.fill, borderColor: p.stroke }} />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Fill</Label>
              <Input type="color" value={n.fill ?? "#D6E5F4"}
                onChange={(e) => onUpdateNode?.(n.id, { fill: e.target.value })}
                className="h-8 p-1 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Stroke</Label>
              <Input type="color" value={n.stroke ?? "#2F5597"}
                onChange={(e) => onUpdateNode?.(n.id, { stroke: e.target.value })}
                className="h-8 p-1 text-xs" />
            </div>
          </div>
          {n.meta && Object.keys(n.meta).length > 0 && (
            <>
              <Separator />
              <div className="space-y-1">
                <Label className="text-xs">Metadata</Label>
                <Textarea
                  readOnly
                  value={Object.entries(n.meta).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}
                  className="text-[10px] min-h-20 font-mono"
                />
              </div>
            </>
          )}
        </div>
        <div className="p-3 border-t flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 text-xs"
            onClick={() => onDuplicateNode?.(n.id)}>
            <Copy className="h-3.5 w-3.5 mr-1" /> Duplicate
          </Button>
          <Button variant="destructive" size="sm" className="flex-1 text-xs"
            onClick={() => onDeleteNode?.(n.id)}>
            <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
          </Button>
        </div>
      </div>
    );
  }

  // Edge
  const e = selected.edge!;
  return (
    <div className={cn("flex flex-col bg-card border-l", className)}>
      <div className="p-3 border-b">
        <div className="text-sm font-semibold">Edge Properties</div>
        <div className="text-[10px] text-muted-foreground mt-0.5">{e.id}</div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <div className="space-y-1">
          <Label htmlFor="ep-label" className="text-xs">Label</Label>
          <Input id="ep-label" value={e.label ?? ""}
            onChange={(ev) => onUpdateEdge?.(e.id, { label: ev.target.value })}
            className="h-8 text-xs"
            placeholder="e.g. syslog, HTTPS, bidirectional sync" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Line style</Label>
          <Select value={e.kind ?? "solid"} onValueChange={(v) => onUpdateEdge?.(e.id, { kind: v as EdgeKind })}>
            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {EDGE_KINDS.map((k) => (
                <SelectItem key={k} value={k} className="text-xs capitalize">{k}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-xs">Source end</Label>
            <Select value={e.sourceEnd ?? "none"} onValueChange={(v) => onUpdateEdge?.(e.id, { sourceEnd: v as EdgeEnd })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {EDGE_ENDS.map((k) => (
                  <SelectItem key={k} value={k} className="text-xs capitalize">{k.replace("-", " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Target end</Label>
            <Select value={e.targetEnd ?? "arrow"} onValueChange={(v) => onUpdateEdge?.(e.id, { targetEnd: v as EdgeEnd })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {EDGE_ENDS.map((k) => (
                  <SelectItem key={k} value={k} className="text-xs capitalize">{k.replace("-", " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Color</Label>
          <Input type="color" value={e.color ?? "#404040"}
            onChange={(ev) => onUpdateEdge?.(e.id, { color: ev.target.value })}
            className="h-8 p-1 text-xs" />
        </div>
      </div>
      <div className="p-3 border-t">
        <Button variant="destructive" size="sm" className="w-full text-xs"
          onClick={() => onDeleteEdge?.(e.id)}>
          <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete Edge
        </Button>
      </div>
    </div>
  );
}

export default PropertiesPanel;
