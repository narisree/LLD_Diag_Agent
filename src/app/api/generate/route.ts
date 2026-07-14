import { NextRequest, NextResponse } from "next/server";
import { generateDiagram, type GenStage } from "@/lib/ai/generate";
import type { DiagramCategory, DiagramSpec } from "@/lib/diagram/types";

export const runtime = "nodejs";
export const maxDuration = 180; // 3 minutes max

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt: string = (body.prompt ?? "").toString().trim();
    const category: DiagramCategory = (body.category ?? "siem") as DiagramCategory;

    if (!prompt) {
      return NextResponse.json({ error: "Missing 'prompt' in request body" }, { status: 400 });
    }

    // Stream stages via NDJSON chunked response.
    // A heartbeat timer sends periodic newline comments to keep the connection
    // alive through proxies/gateways that might otherwise time out.
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (obj: any) => {
          controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        };

        // Heartbeat: send a comment line every 10s to keep connection alive
        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(":\n"));
          } catch {}
        }, 10000);

        try {
          const spec = await generateDiagram({
            prompt,
            category,
            onStage: (stage: GenStage) => {
              send({ type: "stage", stage });
            },
          });
          send({ type: "result", spec });
        } catch (e) {
          send({ type: "error", message: (e as Error).message });
        } finally {
          clearInterval(heartbeat);
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson",
        "Cache-Control": "no-cache, no-transform",
        "X-Accel-Buffering": "no",
        "Connection": "keep-alive",
      },
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
