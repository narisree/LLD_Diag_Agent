"use client";

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
  type OnConnect,
  type ReactFlowInstance,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";

import { VisioNode, type DiagramNodeData } from "./VisioNode";
import { VisioEdge, EdgeMarkerDefs, type VisioEdgeData } from "./VisioEdge";
import { GroupNode, type GroupNodeData } from "./GroupNode";
import { SHAPES_BY_ID, VISIO } from "@/lib/diagram/shapes";
import type { DiagramSpec, DiagramNode, DiagramEdge } from "@/lib/diagram/types";
import { v4 as uuid } from "uuid";
import { Button } from "@/components/ui/button";
import { Undo2, Redo2, Save, Download, ZoomIn, ZoomOut, Maximize } from "lucide-react";

const nodeTypes = { visio: VisioNode, group: GroupNode };
const edgeTypes = { visio: VisioEdge };

export interface DiagramCanvasHandle {
  updateNode: (id: string, patch: Partial<DiagramNode>) => void;
  updateEdge: (id: string, patch: Partial<DiagramEdge>) => void;
  deleteNode: (id: string) => void;
  deleteEdge: (id: string) => void;
  duplicateNode: (id: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  getRfInstance: () => ReactFlowInstance | null;
}

export interface DiagramCanvasProps {
  spec: DiagramSpec;
  onSpecChange?: (spec: DiagramSpec) => void;
  onSelectionChange?: (sel: { kind: "node" | "edge" | "none"; id?: string; node?: DiagramNode; edge?: DiagramEdge }) => void;
  onExportJpeg?: () => void;
  onExportVsdx?: () => void;
  className?: string;
}

function toFlowNodes(spec: DiagramSpec): Node<DiagramNodeData | GroupNodeData>[] {
  // Group nodes first so they render behind regular nodes
  const groupNodes: Node<GroupNodeData>[] = (spec.groups ?? []).map((g) => ({
    id: g.id,
    type: "group",
    position: { x: g.x, y: g.y },
    width: g.width,
    height: g.height,
    data: {
      label: g.label,
      width: g.width,
      height: g.height,
      fill: g.fill,
      stroke: g.stroke,
    },
    style: { width: g.width, height: g.height },
    selectable: false,
    draggable: false,
    connectable: false,
    zIndex: -1,
  } as Node<GroupNodeData>));

  const visioNodes: Node<DiagramNodeData>[] = spec.nodes.map((n) => {
    const shape = SHAPES_BY_ID[n.shapeId] ?? SHAPES_BY_ID["generic.server"];
    return {
      id: n.id,
      type: "visio",
      position: { x: n.x, y: n.y },
      width: n.width,
      height: n.height,
      data: {
        shapeId: n.shapeId,
        label: n.label,
        sublabel: n.sublabel,
        fill: n.fill ?? shape.fill,
        stroke: n.stroke ?? shape.stroke,
        width: n.width,
        height: n.height,
        meta: n.meta,
      },
      style: { width: n.width, height: n.height },
    } as Node<DiagramNodeData>;
  });

  return [...groupNodes, ...visioNodes];
}

function toFlowEdges(spec: DiagramSpec): Edge<VisioEdgeData>[] {
  return spec.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    type: "visio",
    data: {
      label: e.label,
      kind: e.kind ?? "solid",
      sourceEnd: e.sourceEnd ?? "none",
      targetEnd: e.targetEnd ?? "arrow",
      color: e.color ?? "#404040",
    } as VisioEdgeData,
  }));
}

function fromFlowNodes(nodes: Node<DiagramNodeData | GroupNodeData>[], prev: DiagramNode[]): DiagramNode[] {
  return nodes
    .filter((n): n is Node<DiagramNodeData> => n.type === "visio")
    .map((n) => {
      const old = prev.find((p) => p.id === n.id);
      return {
        id: n.id,
        shapeId: n.data.shapeId,
        label: n.data.label,
        sublabel: n.data.sublabel,
        x: n.position.x,
        y: n.position.y,
        width: n.data.width,
        height: n.data.height,
        fill: n.data.fill,
        stroke: n.data.stroke,
        meta: n.data.meta ?? old?.meta,
      };
    });
}

function fromFlowEdges(edges: Edge<VisioEdgeData>[], prev: DiagramEdge[]): DiagramEdge[] {
  return edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.data?.label,
    kind: e.data?.kind,
    sourceEnd: e.data?.sourceEnd,
    targetEnd: e.data?.targetEnd,
    color: e.data?.color,
  }));
}

interface HistoryEntry {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export const DiagramCanvas = forwardRef<DiagramCanvasHandle, DiagramCanvasProps>(function DiagramCanvas({
  spec,
  onSpecChange,
  onSelectionChange,
  onExportJpeg,
  onExportVsdx,
  className,
}, ref) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rfInstanceRef = useRef<ReactFlowInstance | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<DiagramNodeData | GroupNodeData>(toFlowNodes(spec));
  const [edges, setEdges, onEdgesChange] = useEdgesState<VisioEdgeData>(toFlowEdges(spec));

  // History (undo/redo) — kept as state to allow render-time reads (canUndo/canRedo)
  const [history, setHistory] = useState<HistoryEntry[]>([{ nodes: spec.nodes, edges: spec.edges }]);
  const [histIdx, setHistIdx] = useState<number>(0);
  const isApplyingHist = useRef(false);
  // Mutable refs that always mirror the latest history state for stable callbacks
  const historyRef = useRef(history);
  const histIdxRef = useRef(histIdx);
  useEffect(() => { historyRef.current = history; }, [history]);
  useEffect(() => { histIdxRef.current = histIdx; }, [histIdx]);

  // Latest spec/edges/nodes refs for stable callbacks
  const specRef = useRef(spec);
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  useEffect(() => { specRef.current = spec; }, [spec]);
  useEffect(() => { nodesRef.current = nodes; }, [nodes]);
  useEffect(() => { edgesRef.current = edges; }, [edges]);

  // Sync incoming spec changes ONLY when spec.id changes (e.g. AI regenerate or load).
  // Derived-state-from-prop pattern (per React docs) — compare during render and setState if changed.
  // We do NOT depend on spec.nodes/edges to avoid loops when the canvas pushes changes back to parent.
  const [prevSpecId, setPrevSpecId] = useState<string>(spec.id);
  if (prevSpecId !== spec.id) {
    setPrevSpecId(spec.id);
    const newN = toFlowNodes(spec);
    const newE = toFlowEdges(spec);
    setNodes(newN);
    setEdges(newE);
    setHistory([{ nodes: spec.nodes, edges: spec.edges }]);
    setHistIdx(0);
  }

  const pushHistory = useCallback((nextNodes: DiagramNode[], nextEdges: DiagramEdge[]) => {
    if (isApplyingHist.current) return;
    setHistory((prev) => {
      const trimmed = prev.slice(0, histIdxRef.current + 1);
      trimmed.push({ nodes: nextNodes, edges: nextEdges });
      if (trimmed.length > 50) trimmed.shift();
      return trimmed;
    });
    setHistIdx((prev) => Math.min(prev + 1, 49));
  }, []);

  const emitSpec = useCallback((nextNodes: DiagramNode[], nextEdges: DiagramEdge[]) => {
    onSpecChange?.({ ...specRef.current, nodes: nextNodes, edges: nextEdges });
  }, [onSpecChange]);

  // Node change handler — propagate position/dimensions back up
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    const updated = applyNodeChanges(changes, nodesRef.current) as Node<DiagramNodeData | GroupNodeData>[];
    setNodes(updated);
    // Skip pushing history for mere selection changes
    const meaningful = changes.some((c) => c.type !== "select");
    if (meaningful) {
      const dn = fromFlowNodes(updated, specRef.current.nodes);
      pushHistory(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
      emitSpec(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
    }
  }, [setNodes, pushHistory, emitSpec]);

  const handleEdgesChange = useCallback((changes: EdgeChange[]) => {
    const updated = applyEdgeChanges(changes, edgesRef.current) as Edge<VisioEdgeData>[];
    setEdges(updated);
    const meaningful = changes.some((c) => c.type !== "select");
    if (meaningful) {
      const de = fromFlowEdges(updated, specRef.current.edges);
      pushHistory(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
      emitSpec(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
    }
  }, [setEdges, pushHistory, emitSpec]);

  const onConnect: OnConnect = useCallback((conn: Connection) => {
    const newEdge: Edge<VisioEdgeData> = {
      id: `edge_${uuid()}`,
      source: conn.source!,
      target: conn.target!,
      type: "visio",
      data: { label: "", kind: "solid", sourceEnd: "none", targetEnd: "arrow", color: "#404040" },
    };
    const updated = addEdge(newEdge, edgesRef.current) as Edge<VisioEdgeData>[];
    setEdges(updated);
    const de = fromFlowEdges(updated, specRef.current.edges);
    pushHistory(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
    emitSpec(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
  }, [setEdges, pushHistory, emitSpec]);

  const onSelectionChangeHandler = useCallback(({ nodes: selN, edges: selE }: { nodes: Node[]; edges: Edge[] }) => {
    if (selN.length > 0) {
      const n = selN[0];
      // Skip group nodes (not editable)
      if (n.type !== "visio") {
        onSelectionChange?.({ kind: "none" });
        return;
      }
      const data = n.data as DiagramNodeData;
      const dn: DiagramNode = {
        id: n.id,
        shapeId: data.shapeId,
        label: data.label,
        sublabel: data.sublabel,
        x: n.position.x,
        y: n.position.y,
        width: data.width,
        height: data.height,
        fill: data.fill,
        stroke: data.stroke,
        meta: data.meta,
      };
      onSelectionChange?.({ kind: "node", id: n.id, node: dn });
    } else if (selE.length > 0) {
      const e = selE[0] as Edge<VisioEdgeData>;
      const de: DiagramEdge = {
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.data?.label,
        kind: e.data?.kind,
        sourceEnd: e.data?.sourceEnd,
        targetEnd: e.data?.targetEnd,
        color: e.data?.color,
      };
      onSelectionChange?.({ kind: "edge", id: e.id, edge: de });
    } else {
      onSelectionChange?.({ kind: "none" });
    }
  }, [onSelectionChange]);

  // Drop shape from palette
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const shapeId = e.dataTransfer.getData("application/x-shape-id");
    if (!shapeId || !SHAPES_BY_ID[shapeId]) return;
    const shape = SHAPES_BY_ID[shapeId];
    const position = rfInstanceRef.current?.screenToFlowPosition({ x: e.clientX, y: e.clientY });
    if (!position) return;
    const newNode: Node<DiagramNodeData> = {
      id: `n_${uuid().slice(0, 8)}`,
      type: "visio",
      position,
      width: shape.defaultSize.w,
      height: shape.defaultSize.h,
      data: {
        shapeId,
        label: shape.label,
        width: shape.defaultSize.w,
        height: shape.defaultSize.h,
        fill: shape.fill,
        stroke: shape.stroke,
      },
      style: { width: shape.defaultSize.w, height: shape.defaultSize.h },
    };
    const updated = [...nodesRef.current, newNode] as Node<DiagramNodeData | GroupNodeData>[];
    setNodes(updated);
    const dn = fromFlowNodes(updated, specRef.current.nodes);
    pushHistory(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
    emitSpec(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
  }, [setNodes, pushHistory, emitSpec]);

  // Undo/Redo
  const undo = useCallback(() => {
    setHistIdx((cur) => {
      if (cur <= 0) return cur;
      const next = cur - 1;
      const entry = historyRef.current[next];
      isApplyingHist.current = true;
      const newSpec = { ...specRef.current, nodes: entry.nodes, edges: entry.edges };
      setNodes(toFlowNodes(newSpec));
      setEdges(toFlowEdges(newSpec));
      onSpecChange?.(newSpec);
      setTimeout(() => { isApplyingHist.current = false; }, 0);
      return next;
    });
  }, [setNodes, setEdges, onSpecChange]);

  const redo = useCallback(() => {
    setHistIdx((cur) => {
      if (cur >= historyRef.current.length - 1) return cur;
      const next = cur + 1;
      const entry = historyRef.current[next];
      isApplyingHist.current = true;
      const newSpec = { ...specRef.current, nodes: entry.nodes, edges: entry.edges };
      setNodes(toFlowNodes(newSpec));
      setEdges(toFlowEdges(newSpec));
      onSpecChange?.(newSpec);
      setTimeout(() => { isApplyingHist.current = false; }, 0);
      return next;
    });
  }, [setNodes, setEdges, onSpecChange]);

  // Imperative API
  useImperativeHandle(ref, () => ({
    updateNode: (id, patch) => {
      const updated = nodesRef.current.map((n) => {
        if (n.id !== id) return n;
        // Only update visio nodes (group nodes are not editable via this API)
        if (n.type !== "visio") return n;
        const next = { ...n, data: { ...n.data } as DiagramNodeData };
        if (patch.label !== undefined) next.data.label = patch.label;
        if (patch.sublabel !== undefined) next.data.sublabel = patch.sublabel;
        if (patch.shapeId !== undefined) {
          const shape = SHAPES_BY_ID[patch.shapeId];
          next.data.shapeId = patch.shapeId;
          next.data.fill = shape.fill;
          next.data.stroke = shape.stroke;
          next.data.width = shape.defaultSize.w;
          next.data.height = shape.defaultSize.h;
          next.width = shape.defaultSize.w;
          next.height = shape.defaultSize.h;
          next.style = { ...next.style, width: shape.defaultSize.w, height: shape.defaultSize.h };
        }
        if (patch.fill !== undefined) next.data.fill = patch.fill;
        if (patch.stroke !== undefined) next.data.stroke = patch.stroke;
        if (patch.width !== undefined) {
          next.data.width = patch.width;
          next.width = patch.width;
          next.style = { ...next.style, width: patch.width };
        }
        if (patch.height !== undefined) {
          next.data.height = patch.height;
          next.height = patch.height;
          next.style = { ...next.style, height: patch.height };
        }
        return next as Node<DiagramNodeData | GroupNodeData>;
      });
      setNodes(updated);
      const dn = fromFlowNodes(updated, specRef.current.nodes);
      pushHistory(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
      emitSpec(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
    },
    updateEdge: (id, patch) => {
      const updated = edgesRef.current.map((e) => {
        if (e.id !== id) return e;
        const next = { ...e, data: { ...e.data! } };
        if (patch.label !== undefined) next.data!.label = patch.label;
        if (patch.kind !== undefined) next.data!.kind = patch.kind;
        if (patch.sourceEnd !== undefined) next.data!.sourceEnd = patch.sourceEnd;
        if (patch.targetEnd !== undefined) next.data!.targetEnd = patch.targetEnd;
        if (patch.color !== undefined) next.data!.color = patch.color;
        return next;
      });
      setEdges(updated);
      const de = fromFlowEdges(updated as Edge<VisioEdgeData>[], specRef.current.edges);
      pushHistory(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
      emitSpec(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
    },
    deleteNode: (id) => {
      const updatedN = nodesRef.current.filter((n) => n.id !== id);
      const updatedE = edgesRef.current.filter((e) => e.source !== id && e.target !== id);
      setNodes(updatedN);
      setEdges(updatedE);
      const dn = fromFlowNodes(updatedN as Node<DiagramNodeData | GroupNodeData>[], specRef.current.nodes);
      const de = fromFlowEdges(updatedE as Edge<VisioEdgeData>[], specRef.current.edges);
      pushHistory(dn, de);
      emitSpec(dn, de);
    },
    deleteEdge: (id) => {
      const updated = edgesRef.current.filter((e) => e.id !== id);
      setEdges(updated);
      const de = fromFlowEdges(updated as Edge<VisioEdgeData>[], specRef.current.edges);
      pushHistory(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
      emitSpec(fromFlowNodes(nodesRef.current, specRef.current.nodes), de);
    },
    duplicateNode: (id) => {
      const n = nodesRef.current.find((x) => x.id === id);
      if (!n) return;
      if (n.type !== "visio") return;
      const copy: Node<DiagramNodeData> = {
        ...n,
        id: `n_${uuid().slice(0, 8)}`,
        position: { x: n.position.x + 30, y: n.position.y + 30 },
        data: { ...(n.data as DiagramNodeData), label: `${(n.data as DiagramNodeData).label} copy` },
        selected: false,
      };
      const updated = [...nodesRef.current, copy] as Node<DiagramNodeData | GroupNodeData>[];
      setNodes(updated);
      const dn = fromFlowNodes(updated, specRef.current.nodes);
      pushHistory(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
      emitSpec(dn, fromFlowEdges(edgesRef.current, specRef.current.edges));
    },
    undo,
    redo,
    canUndo: () => histIdxRef.current > 0,
    canRedo: () => histIdxRef.current < historyRef.current.length - 1,
    getRfInstance: () => rfInstanceRef.current,
  }), [undo, redo, setNodes, setEdges, pushHistory, emitSpec]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const canUndo = histIdx > 0;
  const canRedo = histIdx < history.length - 1;

  return (
    <div className={`relative ${className ?? ""}`} ref={wrapperRef} style={{ position: "relative", width: "100%", height: "100%", minHeight: 0 }}>
      <EdgeMarkerDefs />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChangeHandler}
        onInit={(inst) => { rfInstanceRef.current = inst; }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        deleteKeyCode={["Delete", "Backspace"]}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          type: "visio",
          markerEnd: { type: MarkerType.ArrowClosed, color: "#404040" },
        }}
        style={{ background: "#fafafa", width: "100%", height: "100%" }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color="#cfcfcf" />
        <Controls showInteractive={false} className="!bg-card !border !shadow-sm" />
        <MiniMap
          pannable
          zoomable
          className="!bg-card !border"
          maskColor="rgba(0,0,0,0.05)"
          nodeColor={(n) => {
            const data = n.data as DiagramNodeData;
            return data.fill ?? VISIO.blueFill;
          }}
          nodeStrokeColor={(n) => {
            const data = n.data as DiagramNodeData;
            return data.stroke ?? VISIO.blueStroke;
          }}
        />
      </ReactFlow>

      {/* Floating toolbar */}
      <div className="absolute top-2 right-2 z-10 flex gap-1.5 rounded-md border bg-card/95 backdrop-blur p-1 shadow-sm">
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" disabled={!canUndo} onClick={undo} title="Undo (Ctrl+Z)">
          <Undo2 className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" disabled={!canRedo} onClick={redo} title="Redo (Ctrl+Shift+Z)">
          <Redo2 className="h-3.5 w-3.5" />
        </Button>
        <div className="w-px bg-border mx-0.5" />
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => rfInstanceRef.current?.fitView({ padding: 0.2 })} title="Fit view">
          <Maximize className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => rfInstanceRef.current?.zoomIn()} title="Zoom in">
          <ZoomIn className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => rfInstanceRef.current?.zoomOut()} title="Zoom out">
          <ZoomOut className="h-3.5 w-3.5" />
        </Button>
        <div className="w-px bg-border mx-0.5" />
        <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={onExportJpeg} title="Export JPEG">
          <Download className="h-3.5 w-3.5 mr-1" /> JPEG
        </Button>
        <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={onExportVsdx} title="Export VSDX">
          <Save className="h-3.5 w-3.5 mr-1" /> VSDX
        </Button>
      </div>
    </div>
  );
});

export default DiagramCanvas;
