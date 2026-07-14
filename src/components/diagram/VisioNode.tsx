"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { SHAPES_BY_ID, VISIO } from "@/lib/diagram/shapes";
import { ShapeIcon, type IconName } from "./ShapeIcon";

export interface DiagramNodeData {
  shapeId: string;
  label: string;
  sublabel?: string;
  fill?: string;
  stroke?: string;
  textColor?: string;
  width: number;
  height: number;
  meta?: Record<string, string>;
  [key: string]: unknown;
}

/**
 * Renders a single Visio-classic shape with a branded SVG icon inside.
 * The shape is drawn with SVG so it matches Visio's geometry primitives
 * (rect / cylinder / cloud / diamond / hexagon / shield / circle / triangle / parallelogram).
 */
function ShapeSVG({
  shapeType,
  width,
  height,
  fill,
  stroke,
  iconName,
  label,
  sublabel,
}: {
  shapeType: string;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  iconName: IconName;
  label: string;
  sublabel?: string;
}) {
  const sw = 1.6;
  const strokeColor = stroke;
  const fillColor = fill;
  const w = width;
  const h = height;

  let shape: React.ReactNode = null;

  switch (shapeType) {
    case "rect": {
      shape = (
        <rect x={sw} y={sw} width={w - 2 * sw} height={h - 2 * sw} rx={6} ry={6}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    case "cylinder": {
      const ry = 10;
      shape = (
        <g>
          <path d={`M ${sw} ${ry}
                    L ${sw} ${h - ry}
                    A ${(w - 2 * sw) / 2} ${ry} 0 0 0 ${w - sw} ${h - ry}
                    L ${w - sw} ${ry}`}
            fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
          <ellipse cx={w / 2} cy={ry} rx={(w - 2 * sw) / 2} ry={ry}
            fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
        </g>
      );
      break;
    }
    case "cloud": {
      shape = (
        <path
          d={`M ${w * 0.25} ${h * 0.65}
              C ${w * 0.05} ${h * 0.55}, ${w * 0.10} ${h * 0.25}, ${w * 0.35} ${h * 0.30}
              C ${w * 0.40} ${h * 0.10}, ${w * 0.70} ${h * 0.10}, ${w * 0.75} ${h * 0.30}
              C ${w * 0.95} ${h * 0.30}, ${w * 0.95} ${h * 0.65}, ${w * 0.75} ${h * 0.70}
              C ${w * 0.70} ${h * 0.90}, ${w * 0.30} ${h * 0.90}, ${w * 0.25} ${h * 0.65} Z`}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    case "circle": {
      shape = (
        <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - sw} ry={h / 2 - sw}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    case "diamond": {
      shape = (
        <path d={`M ${w / 2} ${sw} L ${w - sw} ${h / 2} L ${w / 2} ${h - sw} L ${sw} ${h / 2} Z`}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    case "hexagon": {
      const ix = w * 0.15;
      shape = (
        <path d={`M ${ix} ${sw} L ${w - ix} ${sw} L ${w - sw} ${h / 2} L ${w - ix} ${h - sw} L ${ix} ${h - sw} L ${sw} ${h / 2} Z`}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    case "shield": {
      shape = (
        <path d={`M ${w / 2} ${sw}
                  L ${w - sw} ${h * 0.22}
                  L ${w - sw} ${h * 0.55}
                  Q ${w - sw} ${h - sw} ${w / 2} ${h - sw}
                  Q ${sw} ${h - sw} ${sw} ${h * 0.55}
                  L ${sw} ${h * 0.22} Z`}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    case "triangle": {
      shape = (
        <path d={`M ${w / 2} ${sw} L ${w - sw} ${h - sw} L ${sw} ${h - sw} Z`}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    case "parallelogram": {
      const skew = w * 0.18;
      shape = (
        <path d={`M ${skew} ${sw} L ${w - sw} ${sw} L ${w - skew} ${h - sw} L ${sw} ${h - sw} Z`}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
      break;
    }
    default: {
      shape = (
        <rect x={sw} y={sw} width={w - 2 * sw} height={h - 2 * sw} rx={6} ry={6}
          fill={fillColor} stroke={strokeColor} strokeWidth={sw} />
      );
    }
  }

  // Layout: icon on top, label below. Use foreignObject for the icon so the
  // React <ShapeIcon /> component (which renders an <svg>) can be embedded.
  const iconSize = Math.min(28, h * 0.32, w * 0.22);
  const showIcon = !!iconName;
  const labelY = showIcon ? h * 0.70 : h / 2;
  const subY = labelY + 14;

  return (
    <svg width={w} height={h} style={{ display: "block", overflow: "visible" }}>
      {shape}
      {showIcon && (
        <foreignObject
          x={w / 2 - iconSize / 2}
          y={h * 0.18}
          width={iconSize}
          height={iconSize}
          style={{ pointerEvents: "none" }}
        >
          <ShapeIcon name={iconName} size={iconSize} color={stroke} />
        </foreignObject>
      )}
      <text x={w / 2} y={labelY} textAnchor="middle"
        fontSize={12} fontWeight={600}
        fill={VISIO.textColor}
        dominantBaseline="middle"
        style={{ pointerEvents: "none" }}>
        {label.length > 24 ? label.slice(0, 23) + "…" : label}
      </text>
      {sublabel && (
        <text x={w / 2} y={subY + 4} textAnchor="middle"
          fontSize={10} fill="#595959"
          dominantBaseline="middle"
          style={{ pointerEvents: "none" }}>
          {sublabel.length > 28 ? sublabel.slice(0, 27) + "…" : sublabel}
        </text>
      )}
    </svg>
  );
}

export const VisioNode = memo(function VisioNode({ data, selected }: NodeProps<DiagramNodeData>) {
  const shape = SHAPES_BY_ID[data.shapeId] ?? SHAPES_BY_ID["generic.server"];
  const w = data.width ?? shape.defaultSize.w;
  const h = data.height ?? shape.defaultSize.h;
  const fill = data.fill ?? shape.fill;
  const stroke = data.stroke ?? shape.stroke;
  const iconName = (shape.icon as unknown as IconName) ?? "server";

  return (
    <div
      className="relative"
      style={{
        width: w,
        height: h,
        filter: selected
          ? "drop-shadow(0 0 6px rgba(47,85,151,0.65))"
          : "drop-shadow(0 1px 2px rgba(0,0,0,0.12))",
      }}
    >
      {/* Connection handles on all 4 sides (hidden, but functional) */}
      <Handle type="source" position={Position.Right}  id="r"  style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
      <Handle type="target" position={Position.Left}   id="l"  style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
      <Handle type="source" position={Position.Top}    id="t"  style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
      <Handle type="target" position={Position.Bottom} id="b"  style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
      <Handle type="source" position={Position.Bottom} id="b2" style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
      <Handle type="target" position={Position.Top}    id="t2" style={{ opacity: 0, width: 1, height: 1, border: "none" }} />
      <ShapeSVG
        shapeType={shape.type}
        width={w}
        height={h}
        fill={fill}
        stroke={stroke}
        iconName={iconName}
        label={data.label}
        sublabel={data.sublabel}
      />
    </div>
  );
});

export default VisioNode;
