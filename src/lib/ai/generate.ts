// AI diagram generation pipeline.
// Flow: prompt -> LLM extracts entities/relationships as JSON -> map to shapes ->
//       layout -> (optional) AI icon gen -> self-judge against prompt ->
//       if score < 95, regenerate with critique feedback (up to N attempts).

import ZAI from "z-ai-web-dev-sdk";
import { v4 as uuid } from "uuid";
import type {
  DiagramSpec,
  DiagramNode,
  DiagramEdge,
  DiagramCategory,
} from "../diagram/types";
import { SHAPES_BY_ID, matchShape, VISIO } from "../diagram/shapes";
import { layoutDiagram, fitCanvas } from "../diagram/layout";
import { DEFAULT_CANVAS_WIDTH, DEFAULT_CANVAS_HEIGHT } from "../diagram/types";

const TARGET_SCORE = 95;
const ACCEPTABLE_SCORE = 80; // return immediately if first attempt is decent
const MAX_ATTEMPTS = 2; // reduced from 4 to avoid gateway timeouts

// ────────────────────────────────────────────────────────────
// LLM-extracted intermediate schema
// ────────────────────────────────────────────────────────────
interface RawEntity {
  id: string;
  label: string;
  type?: string;            // hint, free text
  shapeId?: string;         // explicit override
  role?: string;            // e.g. "log source", "siem", "collector"
  tier?: number;            // optional tier hint
  vendor?: string;
  sublabel?: string;
}

interface RawRelationship {
  from: string;
  to: string;
  label?: string;
  kind?: "solid" | "dashed" | "dotted";
  direction?: "forward" | "backward" | "both" | "none";
}

interface RawDiagram {
  title: string;
  description?: string;
  entities: RawEntity[];
  relationships: RawRelationship[];
  groups?: { label: string; entityIds: string[] }[];
}

const SYSTEM_PROMPT = `You are a senior solutions architect who designs Low-Level Design (LLD) diagrams in Microsoft Visio style.
Your job: read a user's natural-language prompt and extract a structured JSON spec for the diagram.

Output STRICT JSON only — no markdown, no commentary. Schema:
{
  "title": string,
  "description": string,
  "entities": [
    { "id": "e1", "label": "Firewall", "type": "firewall", "role": "log source", "vendor": "Palo Alto", "sublabel": "DMZ" }
  ],
  "relationships": [
    { "from": "e1", "to": "e2", "label": "syslog", "kind": "solid", "direction": "forward" }
  ],
  "groups": [
    { "label": "DMZ", "entityIds": ["e1","e3"] }
  ]
}

Rules:
- Every distinct logical component from the prompt MUST become an entity. Do NOT collapse.
- Every data flow / connection in the prompt MUST become a relationship with a meaningful label.
- For SIEM diagrams, the typical flow is: log sources -> collectors/forwarders -> SIEM -> SOAR/analyst dashboard.
- Use specific type hints: firewall, server, database, cloud, siem, soar, ids, edr, collector, threat_intel, dashboard, router, switch, load_balancer, vpn, subnet, internet, proxy, user, api, queue, process, vendor.splunk, vendor.qradar, etc.
- direction: forward = arrow from->to, backward = arrow to->from, both = arrows on both ends, none = no arrow.
- kind: solid (default), dashed (for trust/secondary), dotted (for async/optional).
- Include groups only when the prompt mentions zones, tiers, segments, or clusters.
- Aim for completeness: better to include an extra plausible entity than miss one the user mentioned.`;

interface GenOptions {
  prompt: string;
  category: DiagramCategory;
  // signal a stage update for UI progress
  onStage?: (stage: GenStage) => void;
  // optional critique carried over from previous attempt
  critique?: string;
  // attempt number (1-based)
  attempt?: number;
}

export type GenStage =
  | { kind: "start"; attempt: number; max: number }
  | { kind: "llm_extract"; attempt: number }
  | { kind: "map_shapes"; attempt: number }
  | { kind: "layout"; attempt: number }
  | { kind: "self_judge"; attempt: number }
  | { kind: "regenerate"; attempt: number; critique: string; score: number }
  | { kind: "complete"; attempt: number; score: number; spec: DiagramSpec }
  | { kind: "error"; message: string };

// ────────────────────────────────────────────────────────────
// LLM call — extract raw spec
// ────────────────────────────────────────────────────────────
async function llmExtractRaw(prompt: string, category: DiagramCategory, critique?: string): Promise<RawDiagram> {
  const zai = await ZAI.create();
  const userPrompt = `Diagram category hint: ${category}

User prompt:
"""
${prompt}
"""

${critique ? `Previous attempt critique (incorporate this feedback):\n${critique}\n` : ""}
Return only the JSON spec.`;

  const chat: any = await zai.chat.completions.create({
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: critique ? 0.4 : 0.7, // lower temp when reworking
    max_tokens: 3000,
  });

  const text = chat.choices?.[0]?.message?.content ?? "";

  // Extract JSON even if wrapped in code fences
  let jsonStr = text.trim();
  const fence = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) jsonStr = fence[1].trim();
  // Find first { ... last }
  const first = jsonStr.indexOf("{");
  const last = jsonStr.lastIndexOf("}");
  if (first >= 0 && last > first) jsonStr = jsonStr.slice(first, last + 1);

  try {
    const parsed = JSON.parse(jsonStr) as RawDiagram;
    if (!parsed.entities || !Array.isArray(parsed.entities)) {
      throw new Error("Missing entities array");
    }
    return parsed;
  } catch (e) {
    throw new Error(`LLM returned invalid JSON: ${(e as Error).message}. Raw: ${text.slice(0, 400)}`);
  }
}

// ────────────────────────────────────────────────────────────
// Map raw entities to diagram nodes (with shapeId resolution)
// ────────────────────────────────────────────────────────────
function mapToNodes(raw: RawDiagram, category: DiagramCategory): DiagramNode[] {
  return raw.entities.map((e) => {
    let shapeId = e.shapeId ?? "";
    if (!shapeId || !SHAPES_BY_ID[shapeId]) {
      // Match by label/role/vendor/type
      const searchText = [e.label, e.role, e.type, e.vendor].filter(Boolean).join(" ");
      const shape = matchShape(searchText, category);
      shapeId = shape.id;
    }
    const shape = SHAPES_BY_ID[shapeId] ?? SHAPES_BY_ID["generic.server"];
    return {
      id: e.id,
      shapeId: shape.id,
      label: e.label,
      sublabel: e.sublabel,
      x: 0,
      y: 0,
      width: shape.defaultSize.w,
      height: shape.defaultSize.h,
      meta: {
        role: e.role ?? "",
        vendor: e.vendor ?? "",
        type: e.type ?? "",
        tier: e.tier != null ? String(e.tier) : "",
      },
    } as DiagramNode;
  });
}

function mapToEdges(raw: RawDiagram): DiagramEdge[] {
  return raw.relationships.map((r, idx) => {
    const id = `edge_${idx}_${r.from}_${r.to}`;
    const targetEnd =
      r.direction === "forward" ? "arrow" :
      r.direction === "backward" ? "none" :
      r.direction === "both" ? "arrow" :
      r.direction === "none" ? "none" : "arrow";
    const sourceEnd =
      r.direction === "backward" ? "arrow" :
      r.direction === "both" ? "arrow" : "none";
    return {
      id,
      source: r.from,
      target: r.to,
      label: r.label,
      kind: r.kind ?? "solid",
      sourceEnd,
      targetEnd,
      color: "#404040",
    } as DiagramEdge;
  });
}

// ────────────────────────────────────────────────────────────
// Self-judge: LLM scores the diagram against the prompt
// ────────────────────────────────────────────────────────────
interface JudgeResult {
  score: number; // 0-100
  critique: string;
  breakdown: {
    entityCoverage: number;
    relationshipCoverage: number;
    layoutQuality: number;
    styleMatch: number;
  };
}

async function selfJudge(prompt: string, spec: DiagramSpec, category: DiagramCategory): Promise<JudgeResult> {
  const zai = await ZAI.create();
  const summary = {
    title: spec.title,
    category,
    nodeCount: spec.nodes.length,
    nodes: spec.nodes.map((n) => ({ id: n.id, label: n.label, shape: n.shapeId, sublabel: n.sublabel })),
    edges: spec.edges.map((e) => ({ from: e.source, to: e.target, label: e.label })),
  };

  const judgeSystem = `You are an exacting QA reviewer for Low-Level Design diagrams.
Score the candidate diagram against the user's prompt on a 0–100 scale.

Criteria weights:
- entityCoverage (40%): Every entity / component mentioned in the prompt is present as a node.
- relationshipCoverage (30%): Every connection / data flow mentioned is present as an edge with a correct label.
- layoutQuality (15%): Logical tiered layout (sources → collectors → SIEM → consumers). No orphan nodes.
- styleMatch (15%): Visio classic aesthetic — light fills, dark strokes, rounded rects, arrows.

Return STRICT JSON:
{
  "score": <0-100 integer>,
  "breakdown": { "entityCoverage": <0-100>, "relationshipCoverage": <0-100>, "layoutQuality": <0-100>, "styleMatch": <0-100> },
  "critique": "<1-3 sentences describing what's missing or wrong>"
}

Be strict. Missing even one entity from the prompt should drop entityCoverage below 80.`;

  const userPrompt = `User prompt:
"""
${prompt}
"""

Candidate diagram JSON:
${JSON.stringify(summary, null, 2)}`;

  const chat: any = await zai.chat.completions.create({
    messages: [
      { role: "system", content: judgeSystem },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.2,
    max_tokens: 800,
  });

  const text = chat.choices?.[0]?.message?.content ?? "";
  let jsonStr = text.trim();
  const fence = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) jsonStr = fence[1].trim();
  const first = jsonStr.indexOf("{");
  const last = jsonStr.lastIndexOf("}");
  if (first >= 0 && last > first) jsonStr = jsonStr.slice(first, last + 1);

  try {
    const parsed = JSON.parse(jsonStr) as JudgeResult;
    return {
      score: Math.max(0, Math.min(100, Math.round(parsed.score))),
      critique: parsed.critique ?? "",
      breakdown: {
        entityCoverage: parsed.breakdown?.entityCoverage ?? 0,
        relationshipCoverage: parsed.breakdown?.relationshipCoverage ?? 0,
        layoutQuality: parsed.breakdown?.layoutQuality ?? 0,
        styleMatch: parsed.breakdown?.styleMatch ?? 0,
      },
    };
  } catch {
    // Fallback rule-based score
    return fallbackJudge(prompt, spec);
  }
}

// ────────────────────────────────────────────────────────────
// Fallback rule-based judge (always available even if LLM call fails)
// ────────────────────────────────────────────────────────────
function fallbackJudge(prompt: string, spec: DiagramSpec): JudgeResult {
  const p = prompt.toLowerCase();
  // Crude: tokenize prompt into candidate entity tokens
  const stop = new Set(["the","a","an","to","from","with","and","or","for","of","in","on","into","via","using","by","as","is","are","that","this","their","its","be","will","should","would","can","each","all","both","log","logs","data","flow","between","through"]);
  const tokens = p.split(/[^a-z0-9._-]+/).filter((t) => t.length > 2 && !stop.has(t));

  // Entity coverage: how many tokens are matched by some node label
  const nodeText = spec.nodes.map((n) => `${n.label} ${n.sublabel ?? ""} ${n.meta?.role ?? ""} ${n.meta?.vendor ?? ""}`.toLowerCase()).join(" ");
  let matched = 0;
  const unmatched: string[] = [];
  for (const t of tokens) {
    if (nodeText.includes(t)) matched++;
    else unmatched.push(t);
  }
  const entityCoverage = tokens.length ? Math.round((matched / tokens.length) * 100) : 70;

  // Relationship coverage: any edges at all?
  const relationshipCoverage = spec.edges.length > 0 ? Math.min(100, 60 + spec.edges.length * 8) : 30;

  // Layout: assume decent after layout pass
  const layoutQuality = spec.nodes.length > 0 ? 80 : 30;

  // Style: always Visio in our pipeline
  const styleMatch = 90;

  const score = Math.round(
    entityCoverage * 0.4 + relationshipCoverage * 0.3 + layoutQuality * 0.15 + styleMatch * 0.15
  );

  const critique = unmatched.length
    ? `Possible missing entities: ${unmatched.slice(0, 8).join(", ")}.`
    : "Coverage looks reasonable; verify relationship labels.";

  return { score, critique, breakdown: { entityCoverage, relationshipCoverage, layoutQuality, styleMatch } };
}

// ────────────────────────────────────────────────────────────
// Top-level: generate with rework loop
// ────────────────────────────────────────────────────────────
export async function generateDiagram(opts: GenOptions): Promise<DiagramSpec> {
  const { prompt, category } = opts;
  const maxAttempts = MAX_ATTEMPTS;
  let critique: string | undefined = opts.critique;
  let lastSpec: DiagramSpec | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    opts.onStage?.({ kind: "start", attempt, max: maxAttempts });
    try {
      opts.onStage?.({ kind: "llm_extract", attempt });
      const raw = await llmExtractRaw(prompt, category, critique);

      opts.onStage?.({ kind: "map_shapes", attempt });
      const nodes = mapToNodes(raw, category);
      const edges = mapToEdges(raw);

      opts.onStage?.({ kind: "layout", attempt });
      // Reset positions then layout
      for (const n of nodes) { n.x = 0; n.y = 0; }
      const { width, height } = fitCanvas(nodes, { minWidth: DEFAULT_CANVAS_WIDTH, minHeight: DEFAULT_CANVAS_HEIGHT });
      layoutDiagram(nodes, edges, { width, height, direction: category === "network" ? "TB" : "LR" });

      lastSpec = {
        id: uuid(),
        title: raw.title || "Untitled Diagram",
        category,
        description: raw.description,
        width,
        height,
        nodes,
        edges,
        groups: [],
        meta: {
          prompt,
          attempt,
          score: 0,
          modelUsed: "z-ai",
          generatedAt: new Date().toISOString(),
        },
      };

      opts.onStage?.({ kind: "self_judge", attempt });
      const judge = await selfJudge(prompt, lastSpec, category);
      lastSpec.meta!.score = judge.score;
      lastSpec.meta!.scoreBreakdown = judge.breakdown;
      lastSpec.meta!.critique = judge.critique;

      if (judge.score >= TARGET_SCORE) {
        opts.onStage?.({ kind: "complete", attempt, score: judge.score, spec: lastSpec });
        return lastSpec;
      }

      // Early return: if first attempt is already acceptable (>=80%), skip rework to save time
      if (attempt === 1 && judge.score >= ACCEPTABLE_SCORE) {
        opts.onStage?.({ kind: "complete", attempt, score: judge.score, spec: lastSpec });
        return lastSpec;
      }

      // Below target — feed critique into next attempt
      critique = `Previous attempt scored ${judge.score}/100. Critique: ${judge.critique}. Breakdown: entityCoverage=${judge.breakdown.entityCoverage}, relationshipCoverage=${judge.breakdown.relationshipCoverage}, layoutQuality=${judge.breakdown.layoutQuality}, styleMatch=${judge.breakdown.styleMatch}. Improve by adding missing entities, fixing relationship labels, and ensuring proper tiered flow.`;
      opts.onStage?.({ kind: "regenerate", attempt, critique, score: judge.score });
    } catch (e) {
      const msg = (e as Error).message;
      // If LLM fails entirely on first attempt, abort; else keep last spec
      if (!lastSpec) {
        opts.onStage?.({ kind: "error", message: msg });
        throw e;
      }
      // else fall through — return lastSpec
      break;
    }
  }

  // Return best attempt even if below target
  if (lastSpec) {
    opts.onStage?.({ kind: "complete", attempt: lastSpec.meta?.attempt ?? maxAttempts, score: lastSpec.meta?.score ?? 0, spec: lastSpec });
    return lastSpec;
  }
  throw new Error("Failed to generate diagram after all attempts.");
}
