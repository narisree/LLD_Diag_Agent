"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuid } from "uuid";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import {
  Sparkles,
  Wand2,
  Download,
  Save,
  RefreshCw,
  Network,
  Shield,
  Cloud,
  Boxes,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  RotateCcw,
  Cpu,
  Layers,
  X,
  FileDown,
  Bookmark,
} from "lucide-react";

import { ShapePalette } from "@/components/diagram/ShapePalette";
import { PropertiesPanel, type SelectedInfo } from "@/components/diagram/PropertiesPanel";
import { DiagramCanvas, type DiagramCanvasHandle } from "@/components/diagram/DiagramCanvas";
import type { DiagramSpec, DiagramCategory, DiagramNode, DiagramEdge } from "@/lib/diagram/types";
import type { GenStage } from "@/lib/ai/generate";

const CATEGORIES: { id: DiagramCategory; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: "siem",    label: "SIEM",        icon: <Shield className="h-4 w-4" />,  desc: "Log sources → collectors → SIEM → SOAR" },
  { id: "network", label: "Network LLD", icon: <Network className="h-4 w-4" />, desc: "Routers, switches, firewalls, subnets" },
  { id: "cloud",   label: "Cloud Arch",  icon: <Cloud className="h-4 w-4" />,   desc: "AWS / Azure / GCP services" },
  { id: "generic", label: "Generic LLD", icon: <Boxes className="h-4 w-4" />,   desc: "Any architecture or flow" },
];

const SAMPLES: { id: string; category: DiagramCategory; title: string; prompt: string }[] = [
  {
    id: "siem-enterprise",
    category: "siem",
    title: "Enterprise SIEM (Splunk)",
    prompt:
      "Design a low-level diagram of an enterprise SIEM integration. Log sources include Palo Alto firewalls in the DMZ, Windows domain controllers, Linux web servers, and AWS CloudTrail. Logs are forwarded via Filebeat and Winlogbeat to a central Logstash collector. Logstash forwards to Splunk indexers. A Splunk search head provides dashboards for SOC analysts. Threat intelligence feeds (STIX/TAXII) enrich the data. Critical alerts are sent to a SOAR platform for automated response.",
  },
  {
    id: "siem-qradar",
    category: "siem",
    title: "IBM QRadar SIEM",
    prompt:
      "Show a SIEM architecture using IBM QRadar. Network devices (Cisco routers, ASA firewall) send syslog via a QRadar Flow Processor. Endpoint logs come from Windows endpoints via QRadar WinCollect agent. Cloud SaaS logs flow from Microsoft 365 and AWS via QRadar Data Edge. All events are processed by the QRadar Event Processor and stored in the QRadar Data Node. SOC analysts use the QRadar Console for investigation. Offenses are forwarded to IBM Resilient SOAR.",
  },
  {
    id: "network-dmz",
    category: "network",
    title: "DMZ Network Topology",
    prompt:
      "Draw a low-level network diagram with a DMZ segment. Internet connects to an external Palo Alto firewall, then to a load balancer. The load balancer distributes traffic to two web servers in the DMZ subnet (10.0.1.0/24). The DMZ firewall connects to the internal network with a Cisco core switch. Internal subnet (10.0.2.0/24) hosts application servers and a database cluster. A VPN gateway provides remote access for users to the internal network.",
  },
  {
    id: "cloud-aws",
    category: "cloud",
    title: "AWS 3-Tier Web App",
    prompt:
      "Design an AWS cloud architecture for a 3-tier web application. Users connect via Route53 to a CloudFront distribution. CloudFront forwards to an Application Load Balancer in a public subnet. The ALB routes to ECS Fargate containers running the web app in a private subnet. The app tier connects to an Amazon RDS PostgreSQL Multi-AZ database in an isolated subnet. CloudWatch logs are shipped to a central logging account. AWS WAF protects the edge. Secrets are stored in AWS Secrets Manager.",
  },
  {
    id: "generic-microservices",
    category: "generic",
    title: "Microservices + Kafka",
    prompt:
      "Draw a microservices architecture. A web client connects through an API Gateway. The gateway routes to three microservices: User Service, Order Service, and Payment Service. User Service reads/writes to a PostgreSQL database. Order Service publishes events to a Kafka queue. Payment Service consumes from Kafka and writes to a MongoDB database. A Redis cache sits in front of the User Service. All services emit logs to a central ELK stack.",
  },
];

interface StageLog {
  attempt: number;
  kind: GenStage["kind"];
  message: string;
  score?: number;
  critique?: string;
  ts: number;
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState<DiagramCategory>("siem");
  const [generating, setGenerating] = useState(false);
  const [stages, setStages] = useState<StageLog[]>([]);
  const [spec, setSpec] = useState<DiagramSpec | null>(null);
  const [selected, setSelected] = useState<SelectedInfo>({ kind: "none" });
  const [exporting, setExporting] = useState<"jpeg" | "vsdx" | null>(null);
  const canvasRef = useRef<DiagramCanvasHandle>(null);
  const stageAreaRef = useRef<HTMLDivElement>(null);

  const hasSpec = !!spec;

  // ─── Generation stream consumer ─────────────────────────
  const onStage = useCallback((s: StageLog) => {
    setStages((prev) => [...prev, s]);
    if (stageAreaRef.current) {
      stageAreaRef.current.scrollTop = stageAreaRef.current.scrollHeight;
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt describing the diagram.");
      return;
    }
    setGenerating(true);
    setStages([]);
    setSpec(null);

    try {
      const resp = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, category }),
      });
      if (!resp.ok || !resp.body) {
        throw new Error(`Generation failed: HTTP ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          // Skip heartbeat comment lines (start with ":")
          if (line.trim().startsWith(":")) continue;
          try {
            const msg = JSON.parse(line);
            handleStreamMessage(msg, onStage, setSpec);
          } catch (e) {
            // ignore parse errors on partial lines
          }
        }
      }
      // Final flush
      if (buf.trim()) {
        try {
          const msg = JSON.parse(buf);
          handleStreamMessage(msg, onStage, setSpec);
        } catch {}
      }
    } catch (e) {
      toast.error((e as Error).message);
      onStage({ attempt: 0, kind: "error", message: (e as Error).message, ts: Date.now() });
    } finally {
      setGenerating(false);
    }
  }, [prompt, category, onStage]);

  function handleStreamMessage(
    msg: any,
    onStage: (s: StageLog) => void,
    setSpec: (s: DiagramSpec) => void,
  ) {
    if (msg.type === "stage") {
      const st = msg.stage as GenStage;
      const msg2 = stageToMessage(st);
      onStage({ attempt: "attempt" in st ? st.attempt : 0, kind: st.kind, message: msg2.message, score: msg2.score, critique: msg2.critique, ts: Date.now() });
    } else if (msg.type === "result") {
      setSpec(msg.spec as DiagramSpec);
      const sc = msg.spec?.meta?.score ?? 0;
      onStage({ attempt: msg.spec?.meta?.attempt ?? 0, kind: "complete", message: `Final diagram ready — accuracy ${sc}%`, score: sc, ts: Date.now() });
      toast.success(`Diagram generated with ${sc}% accuracy`);
    } else if (msg.type === "error") {
      onStage({ attempt: 0, kind: "error", message: msg.message, ts: Date.now() });
      toast.error(msg.message);
    }
  }

  function stageToMessage(st: GenStage): { message: string; score?: number; critique?: string } {
    switch (st.kind) {
      case "start":      return { message: `Attempt ${st.attempt}/${st.max} — starting generation` };
      case "llm_extract":return { message: `Attempt ${st.attempt} — extracting entities & relationships via LLM` };
      case "map_shapes": return { message: `Attempt ${st.attempt} — mapping entities to Visio shapes` };
      case "layout":     return { message: `Attempt ${st.attempt} — computing tiered layout` };
      case "self_judge": return { message: `Attempt ${st.attempt} — self-judging diagram accuracy` };
      case "regenerate": return { message: `Score ${st.score}% — below 95%, regenerating with critique`, score: st.score, critique: st.critique };
      case "complete":   return { message: `Final accuracy ${st.score}% — done`, score: st.score };
      case "error":      return { message: st.message };
    }
  }

  // ─── Spec updates from canvas ────────────────────────────
  const handleSpecChange = useCallback((next: DiagramSpec) => {
    setSpec(next);
  }, []);

  // ─── Selection-driven updates ────────────────────────────
  const handleUpdateNode = useCallback((id: string, patch: Partial<DiagramNode>) => {
    canvasRef.current?.updateNode(id, patch);
  }, []);
  const handleUpdateEdge = useCallback((id: string, patch: Partial<DiagramEdge>) => {
    canvasRef.current?.updateEdge(id, patch);
  }, []);
  const handleDeleteNode = useCallback((id: string) => {
    canvasRef.current?.deleteNode(id);
    setSelected({ kind: "none" });
  }, []);
  const handleDeleteEdge = useCallback((id: string) => {
    canvasRef.current?.deleteEdge(id);
    setSelected({ kind: "none" });
  }, []);
  const handleDuplicateNode = useCallback((id: string) => {
    canvasRef.current?.duplicateNode(id);
  }, []);

  // ─── Exports ─────────────────────────────────────────────
  const handleExport = useCallback(async (fmt: "jpeg" | "vsdx") => {
    if (!spec) return;
    setExporting(fmt);
    try {
      const resp = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spec, format: fmt, scale: 2.0 }),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || `Export failed: HTTP ${resp.status}`);
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ext = fmt === "jpeg" ? ".jpg" : ".vsdx";
      const name = (spec.title || "diagram").replace(/[^a-zA-Z0-9-_]+/g, "_") + ext;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`${fmt.toUpperCase()} downloaded`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setExporting(null);
    }
  }, [spec]);

  // ─── Reset ───────────────────────────────────────────────
  const handleReset = useCallback(() => {
    setSpec(null);
    setStages([]);
    setSelected({ kind: "none" });
  }, []);

  // ─── Save / Load (persisted diagrams) ────────────────────
  interface SavedDiagram {
    id: string;
    title: string;
    category: string;
    prompt: string;
    accuracy: number;
    updatedAt: string;
  }
  const [savedDiagrams, setSavedDiagrams] = useState<SavedDiagram[]>([]);

  // Load list on mount
  useEffect(() => {
    fetch("/api/diagrams")
      .then((r) => r.json())
      .then((d) => setSavedDiagrams(d.diagrams ?? []))
      .catch(() => {});
  }, []);

  const refreshSaved = useCallback(async () => {
    try {
      const r = await fetch("/api/diagrams");
      const d = await r.json();
      setSavedDiagrams(d.diagrams ?? []);
    } catch {}
  }, []);

  const handleSaveDiagram = useCallback(async () => {
    if (!spec) return;
    try {
      const r = await fetch("/api/diagrams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spec }),
      });
      if (!r.ok) throw new Error("Save failed");
      toast.success("Diagram saved to library");
      refreshSaved();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }, [spec, refreshSaved]);

  const handleLoadDiagram = useCallback(async (id: string) => {
    try {
      const r = await fetch(`/api/diagrams/${id}`);
      if (!r.ok) throw new Error("Load failed");
      const d = await r.json();
      setSpec(d.spec);
      setSelected({ kind: "none" });
      toast.success(`Loaded: ${d.title}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }, []);

  const handleDeleteDiagram = useCallback(async (id: string) => {
    try {
      await fetch(`/api/diagrams/${id}`, { method: "DELETE" });
      refreshSaved();
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }, [refreshSaved]);

  // ─── Sample prompt loader ────────────────────────────────
  const loadSample = useCallback((s: typeof SAMPLES[number]) => {
    setPrompt(s.prompt);
    setCategory(s.category);
  }, []);

  const finalScore = spec?.meta?.score;
  const finalAttempt = spec?.meta?.attempt;
  const scoreBreakdown = spec?.meta?.scoreBreakdown;
  const targetMet = (finalScore ?? 0) >= 95;

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="flex h-14 items-center px-4 gap-3">
          <div className="flex items-center gap-2 font-semibold tracking-tight">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Wand2 className="h-4 w-4" />
            </div>
            <span>VisioAI</span>
            <Badge variant="secondary" className="text-[10px] hidden sm:inline-flex">LLD Generator</Badge>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {hasSpec && (
              <>
                <Badge variant="outline" className="hidden md:inline-flex text-[11px]">
                  <Cpu className="h-3 w-3 mr-1" />
                  {spec?.nodes.length ?? 0} nodes · {spec?.edges.length ?? 0} edges
                </Badge>
                {finalScore != null && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge variant={targetMet ? "default" : "destructive"} className="text-[11px] cursor-help">
                          {targetMet ? <CheckCircle2 className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
                          {finalScore}%
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="text-xs">
                        <div className="space-y-0.5">
                          <div>Accuracy after {finalAttempt} attempt(s)</div>
                          {scoreBreakdown && (
                            <>
                              <div className="text-[10px] opacity-80">Entities: {scoreBreakdown.entityCoverage}%</div>
                              <div className="text-[10px] opacity-80">Relations: {scoreBreakdown.relationshipCoverage}%</div>
                              <div className="text-[10px] opacity-80">Layout: {scoreBreakdown.layoutQuality}%</div>
                              <div className="text-[10px] opacity-80">Style: {scoreBreakdown.styleMatch}%</div>
                            </>
                          )}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                <Button size="sm" variant="ghost" className="text-xs" onClick={() => handleExport("jpeg")} disabled={exporting !== null}>
                  {exporting === "jpeg" ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Download className="h-3.5 w-3.5 mr-1" />}
                  JPEG
                </Button>
                <Button size="sm" variant="ghost" className="text-xs" onClick={() => handleExport("vsdx")} disabled={exporting !== null}>
                  {exporting === "vsdx" ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1" />}
                  VSDX
                </Button>
                <Separator orientation="vertical" className="h-6" />
                <Button size="sm" variant="ghost" className="text-xs" onClick={handleSaveDiagram} title="Save to library">
                  <Bookmark className="h-3.5 w-3.5 mr-1" /> Save
                </Button>
                <Button size="sm" variant="ghost" className="text-xs" onClick={handleReset}>
                  <RotateCcw className="h-3.5 w-3.5 mr-1" /> New
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      {!hasSpec ? (
        <LandingView
          prompt={prompt}
          setPrompt={setPrompt}
          category={category}
          setCategory={setCategory}
          generating={generating}
          stages={stages}
          onGenerate={handleGenerate}
          onSample={loadSample}
          stageAreaRef={stageAreaRef}
          savedDiagrams={savedDiagrams}
          onLoadDiagram={handleLoadDiagram}
        />
      ) : (
        <EditorView
          spec={spec!}
          canvasRef={canvasRef}
          onSpecChange={handleSpecChange}
          onSelectionChange={setSelected}
          selected={selected}
          onUpdateNode={handleUpdateNode}
          onUpdateEdge={handleUpdateEdge}
          onDeleteNode={handleDeleteNode}
          onDeleteEdge={handleDeleteEdge}
          onDuplicateNode={handleDuplicateNode}
          onExportJpeg={() => handleExport("jpeg")}
          onExportVsdx={() => handleExport("vsdx")}
          exporting={exporting}
          stages={stages}
          onLoadDiagram={handleLoadDiagram}
          onSaveDiagram={handleSaveDiagram}
          savedDiagrams={savedDiagrams}
        />
      )}
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// Landing / generation view
// ───────────────────────────────────────────────────────────
function LandingView({
  prompt,
  setPrompt,
  category,
  setCategory,
  generating,
  stages,
  onGenerate,
  onSample,
  stageAreaRef,
  savedDiagrams,
  onLoadDiagram,
}: {
  prompt: string;
  setPrompt: (v: string) => void;
  category: DiagramCategory;
  setCategory: (v: DiagramCategory) => void;
  generating: boolean;
  stages: StageLog[];
  onGenerate: () => void;
  onSample: (s: typeof SAMPLES[number]) => void;
  stageAreaRef: React.RefObject<HTMLDivElement>;
  savedDiagrams: Array<{ id: string; title: string; category: string; accuracy: number; updatedAt: string }>;
  onLoadDiagram: (id: string) => void;
}) {
  const [showStages, setShowStages] = useState(false);

  const shouldShowStages = generating || stages.length > 0;
  if (showStages !== shouldShowStages) {
    setShowStages(shouldShowStages);
  }

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
        {/* Hero */}
        <div className="text-center mb-8 md:mb-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-[11px] text-muted-foreground mb-4">
            <Sparkles className="h-3 w-3 text-primary" />
            AI-powered · Visio-classic · 95% accuracy
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
            Describe it. Get a <span className="text-primary">Visio diagram</span>.
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm md:text-base">
            VisioAI converts your natural-language prompt into a polished Low-Level Design diagram —
            SIEM integrations, network topologies, cloud architectures, microservices.
            Export to JPEG or editable VSDX. Self-judges for 95% accuracy and reworks until it gets there.
          </p>
        </div>

        {/* Prompt card */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-primary" />
              Diagram Prompt
            </CardTitle>
            <CardDescription className="text-xs">
              Describe components, data flows, vendors, and zones. More detail → higher accuracy.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Diagram type</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    disabled={generating}
                    className={`flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-all disabled:opacity-50 ${
                      category === c.id ? "border-primary bg-primary/5 shadow-sm" : "hover:border-primary/40 hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {c.icon}
                      <span className="text-xs font-semibold">{c.label}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground leading-tight">{c.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Prompt</label>
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={generating}
                rows={6}
                placeholder="e.g. Design an enterprise SIEM with Palo Alto firewalls sending syslog via Filebeat to Splunk indexers, with SOC dashboards and SOAR integration for automated response..."
                className="resize-y text-sm"
              />
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">{prompt.length} chars</span>
                <Button size="sm" onClick={onGenerate} disabled={generating || !prompt.trim()} className="text-xs">
                  {generating ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-1" />}
                  {generating ? "Generating…" : "Generate Diagram"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sample prompts */}
        {!generating && (
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Layers className="h-4 w-4 text-primary" />
                Try a sample prompt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {SAMPLES.map((s) => {
                  const cat = CATEGORIES.find((c) => c.id === s.category)!;
                  return (
                    <button
                      key={s.id}
                      onClick={() => onSample(s)}
                      className="group rounded-lg border p-3 text-left transition-all hover:border-primary/40 hover:bg-muted/40 hover:shadow-sm"
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        {cat.icon}
                        <span className="text-xs font-semibold">{s.title}</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">
                        {s.prompt}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Generation stages */}
        {showStages && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Cpu className="h-4 w-4 text-primary animate-pulse" />
                Generation Pipeline
              </CardTitle>
              <CardDescription className="text-xs">
                LLM extraction → shape mapping → layout → self-judge → rework loop (max 2 attempts)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div ref={stageAreaRef} className="max-h-72 overflow-y-auto space-y-1.5 pr-2">
                {stages.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <span className="text-[10px] text-muted-foreground mt-0.5 w-12 shrink-0 font-mono">
                      {new Date(s.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                    </span>
                    <span className="mt-0.5">
                      {s.kind === "complete" && s.score != null && s.score >= 95 && <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />}
                      {s.kind === "complete" && s.score != null && s.score < 95 && <AlertCircle className="h-3.5 w-3.5 text-amber-600" />}
                      {s.kind === "regenerate" && <RefreshCw className="h-3.5 w-3.5 text-amber-600" />}
                      {s.kind === "error" && <X className="h-3.5 w-3.5 text-red-600" />}
                      {(s.kind === "start" || s.kind === "llm_extract" || s.kind === "map_shapes" || s.kind === "layout" || s.kind === "self_judge") && (
                        <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                      )}
                    </span>
                    <span className="flex-1 text-foreground">
                      {s.message}
                      {s.critique && (
                        <span className="block text-[10px] text-muted-foreground italic mt-0.5">{s.critique}</span>
                      )}
                    </span>
                  </div>
                ))}
                {generating && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground italic">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Working…
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Saved diagrams library */}
        {!generating && savedDiagrams.length > 0 && (
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Save className="h-4 w-4 text-primary" />
                Your saved diagrams
              </CardTitle>
              <CardDescription className="text-xs">
                Click any diagram to open it in the editor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {savedDiagrams.map((d) => {
                  const cat = CATEGORIES.find((c) => c.id === d.category);
                  return (
                    <button
                      key={d.id}
                      onClick={() => onLoadDiagram(d.id)}
                      className="group rounded-lg border p-3 text-left transition-all hover:border-primary/40 hover:bg-muted/40 hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          {cat?.icon}
                          <span className="text-xs font-semibold truncate max-w-[140px]">{d.title}</span>
                        </div>
                        <Badge variant={d.accuracy >= 95 ? "default" : "secondary"} className="text-[10px]">
                          {d.accuracy}%
                        </Badge>
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {new Date(d.updatedAt).toLocaleDateString()} {new Date(d.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Feature strip */}
        {!generating && stages.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-8">
            <FeatureCard icon={<Wand2 className="h-4 w-4" />} title="Hybrid AI generation" desc="LLM structures entities + relationships, then renderer applies Visio-classic styling." />
            <FeatureCard icon={<RefreshCw className="h-4 w-4" />} title="95% accuracy loop" desc="LLM self-judge scores each attempt; if below 95%, regenerates with critique feedback." />
            <FeatureCard icon={<FileDown className="h-4 w-4" />} title="JPEG + VSDX export" desc="Flattened JPEG for sharing, native VSDX for editing in Microsoft Visio." />
          </div>
        )}
      </div>
    </main>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-1.5 mb-1 text-primary">
        {icon}
        <span className="text-xs font-semibold">{title}</span>
      </div>
      <p className="text-[11px] text-muted-foreground leading-tight">{desc}</p>
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// Editor view (after generation)
// ───────────────────────────────────────────────────────────
function EditorView({
  spec,
  canvasRef,
  onSpecChange,
  onSelectionChange,
  selected,
  onUpdateNode,
  onUpdateEdge,
  onDeleteNode,
  onDeleteEdge,
  onDuplicateNode,
  onExportJpeg,
  onExportVsdx,
  exporting,
  stages,
  onSaveDiagram,
  savedDiagrams,
  onLoadDiagram,
}: {
  spec: DiagramSpec;
  canvasRef: React.RefObject<DiagramCanvasHandle>;
  onSpecChange: (s: DiagramSpec) => void;
  onSelectionChange: (s: SelectedInfo) => void;
  selected: SelectedInfo;
  onUpdateNode: (id: string, patch: Partial<DiagramNode>) => void;
  onUpdateEdge: (id: string, patch: Partial<DiagramEdge>) => void;
  onDeleteNode: (id: string) => void;
  onDeleteEdge: (id: string) => void;
  onDuplicateNode: (id: string) => void;
  onExportJpeg: () => void;
  onExportVsdx: () => void;
  exporting: "jpeg" | "vsdx" | null;
  stages: StageLog[];
  onSaveDiagram: () => void;
  savedDiagrams: Array<{ id: string; title: string; category: string; accuracy: number; updatedAt: string }>;
  onLoadDiagram: (id: string) => void;
}) {
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);

  return (
    <main className="flex-1 flex min-h-0 h-[calc(100vh-3.5rem)] relative">
      {/* Left: shape palette */}
      <div className={`${leftCollapsed ? "w-10" : "w-56"} transition-all duration-200 shrink-0 h-full`}>
        {leftCollapsed ? (
          <button
            onClick={() => setLeftCollapsed(false)}
            className="h-full w-full flex items-center justify-center border-r text-muted-foreground hover:text-foreground hover:bg-muted"
            title="Expand shapes"
          >
            <Layers className="h-4 w-4" />
          </button>
        ) : (
          <div className="relative h-full">
            <ShapePalette className="h-full" />
            <button
              onClick={() => setLeftCollapsed(true)}
              className="absolute top-1 right-1 z-10 rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted"
              title="Collapse"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Center: canvas */}
      <div className="flex-1 min-w-0 min-h-0 h-full relative">
        <DiagramCanvas
          ref={canvasRef}
          spec={spec}
          onSpecChange={onSpecChange}
          onSelectionChange={onSelectionChange}
          onExportJpeg={onExportJpeg}
          onExportVsdx={onExportVsdx}
          className="border-x absolute inset-0"
        />
      </div>

      {/* Right: properties / metadata */}
      <div className={`${rightCollapsed ? "w-10" : "w-72"} transition-all duration-200 shrink-0 h-full`}>
        {rightCollapsed ? (
          <button
            onClick={() => setRightCollapsed(false)}
            className="h-full w-full flex items-center justify-center border-l text-muted-foreground hover:text-foreground hover:bg-muted"
            title="Expand properties"
          >
            <Layers className="h-4 w-4" />
          </button>
        ) : (
          <div className="relative h-full flex flex-col">
            <PropertiesPanel
              selected={selected}
              onUpdateNode={onUpdateNode}
              onUpdateEdge={onUpdateEdge}
              onDeleteNode={onDeleteNode}
              onDeleteEdge={onDeleteEdge}
              onDuplicateNode={onDuplicateNode}
              className="h-full"
            />
            <button
              onClick={() => setRightCollapsed(true)}
              className="absolute top-1 right-1 z-10 rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted"
              title="Collapse"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
