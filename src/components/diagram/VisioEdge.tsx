"use client";

import React, { memo } from "react";
import { EdgeLabelRenderer, getBezierPath, getSmoothStepPath, type EdgeProps } from "reactflow";

export interface VisioEdgeData {
  label?: string;
  kind?: "solid" | "dashed" | "dotted";
  targetEnd?: "none" | "arrow" | "open-arrow" | "diamond";
  sourceEnd?: "none" | "arrow" | "open-arrow" | "diamond";
  color?: string;
  [key: string]: unknown;
}

function markerId(end: string, color: string) {
  return `visio-marker-${end}-${color.replace("#", "")}`;
}

/**
 * Markers are defined once globally (see <EdgeMarkerDefs />).
 * Here we just reference them by id.
 */
export const VisioEdge = memo(function VisioEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<VisioEdgeData>) {
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.25,
    borderRadius: 12,
  });

  const kind = data?.kind ?? "solid";
  const color = data?.color ?? "#404040";
  const targetEnd = data?.targetEnd ?? "arrow";
  const sourceEnd = data?.sourceEnd ?? "none";

  const dashArray =
    kind === "dashed" ? "8 4" :
    kind === "dotted" ? "2 4" :
    undefined;

  const targetMarker = targetEnd !== "none" ? `url(#${markerId(targetEnd, color)})` : undefined;
  const sourceMarker = sourceEnd !== "none" ? `url(#${markerId(sourceEnd, color)})` : undefined;

  return (
    <>
      <path
        id={id}
        d={path}
        stroke={selected ? "#2F5597" : color}
        strokeWidth={selected ? 2.2 : 1.6}
        fill="none"
        strokeDasharray={dashArray}
        markerStart={sourceMarker}
        markerEnd={targetMarker}
        style={{ transition: "stroke 0.15s" }}
      />
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              background: "rgba(255,255,255,0.95)",
              border: "1px solid #d4d4d4",
              borderRadius: 4,
              padding: "1px 6px",
              fontSize: 11,
              fontWeight: 500,
              color: "#404040",
              pointerEvents: "none",
              whiteSpace: "nowrap",
            }}
            className="nodrag nopan"
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});

export default VisioEdge;

/**
 * Global SVG <defs> with arrow markers for every color/end-style combo we use.
 * Render this once inside the React Flow container.
 */
export function EdgeMarkerDefs() {
  const colors = ["#404040", "#2F5597", "#C00000", "#548235", "#C65911"];
  const ends: Array<"arrow" | "open-arrow" | "diamond"> = ["arrow", "open-arrow", "diamond"];

  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        {colors.map((c) =>
          ends.map((e) => (
            <marker
              key={`${e}-${c}`}
              id={`visio-marker-${e}-${c.replace("#", "")}`}
              viewBox="0 0 12 12"
              refX={e === "diamond" ? 11 : 10}
              refY={6}
              markerWidth={9}
              markerHeight={9}
              orient="auto-start-reverse"
            >
              {e === "arrow" && (
                <path d="M 0 0 L 12 6 L 0 12 z" fill={c} stroke={c} strokeWidth={0.5} />
              )}
              {e === "open-arrow" && (
                <path d="M 0 0 L 12 6 L 0 12" fill="none" stroke={c} strokeWidth={1.5} />
              )}
              {e === "diamond" && (
                <path d="M 0 6 L 6 0 L 12 6 L 6 12 z" fill={c} stroke={c} strokeWidth={0.5} />
              )}
            </marker>
          ))
        )}
      </defs>
    </svg>
  );
}
