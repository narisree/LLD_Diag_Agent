// Core diagram domain types — shared across frontend, AI pipeline, and exporters.

export type DiagramCategory = "siem" | "network" | "cloud" | "generic";

export type ShapeCategory =
  | "generic"
  | "security"
  | "network"
  | "vendor"
  | "azure";

export interface ShapeDef {
  id: string;           // unique id e.g. "security.siem"
  category: ShapeCategory;
  label: string;        // human label e.g. "SIEM Platform"
  type: string;         // shape kind: "rect" | "cylinder" | "hexagon" | "cloud" | "diamond" | "circle" | "parallelogram" | "shield" | "triangle"
  defaultSize: { w: number; h: number };
  fill: string;         // hex
  stroke: string;       // hex
  textColor: string;    // hex
  icon: string;         // emoji or short glyph for inline icon (rendered above label)
  keywords: string[];   // AI keyword matching hints
}

export interface DiagramNode {
  id: string;
  shapeId: string;       // reference into ShapeDef
  label: string;
  sublabel?: string;
  // Position is in canvas px (top-left of node bbox)
  x: number;
  y: number;
  width: number;
  height: number;
  // Optional color overrides (hex)
  fill?: string;
  stroke?: string;
  // Optional metadata returned by AI (e.g. role, tier)
  meta?: Record<string, string>;
}

export type EdgeKind = "solid" | "dashed" | "dotted";
export type EdgeEnd = "none" | "arrow" | "open-arrow" | "diamond";

export interface DiagramEdge {
  id: string;
  source: string;        // node id
  target: string;        // node id
  label?: string;
  kind?: EdgeKind;       // default solid
  sourceEnd?: EdgeEnd;   // default none
  targetEnd?: EdgeEnd;   // default arrow
  color?: string;        // hex
}

export interface DiagramGroup {
  id: string;
  label: string;
  // bounding box on canvas
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: string;        // light fill
  stroke?: string;
}

export interface DiagramSpec {
  id: string;
  title: string;
  category: DiagramCategory;
  description?: string;
  width: number;        // canvas width px
  height: number;       // canvas height px
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups: DiagramGroup[];
  // AI generation metadata
  meta?: {
    prompt: string;
    attempt: number;
    score: number;            // 0-100
    scoreBreakdown?: {
      entityCoverage: number;
      relationshipCoverage: number;
      layoutQuality: number;
      styleMatch: number;
    };
    critique?: string;
    modelUsed?: string;
    generatedAt?: string;
  };
}

export const DEFAULT_CANVAS_WIDTH = 1400;
export const DEFAULT_CANVAS_HEIGHT = 900;
