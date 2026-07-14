"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";

export interface GroupNodeData {
  label: string;
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  [key: string]: unknown;
}

/**
 * A background band that visually groups nodes together.
 * Renders behind regular nodes (z-index lower), not selectable/connectable.
 */
export const GroupNode = memo(function GroupNode({ data }: NodeProps<GroupNodeData>) {
  const w = data.width ?? 200;
  const h = data.height ?? 100;
  const fill = data.fill ?? "#F5F5F5";
  const stroke = data.stroke ?? "#A6A6A6";

  return (
    <div
      style={{
        width: w,
        height: h,
        background: fill,
        border: `1.5px dashed ${stroke}`,
        borderRadius: 8,
        opacity: 0.55,
        position: "relative",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 6,
          left: 10,
          fontSize: 11,
          fontWeight: 600,
          color: "#595959",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        }}
      >
        {data.label}
      </div>
      {/* Hidden handles so RF doesn't complain */}
      <Handle type="target" position={Position.Left} id="l" style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
      <Handle type="source" position={Position.Right} id="r" style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
    </div>
  );
});

export default GroupNode;
