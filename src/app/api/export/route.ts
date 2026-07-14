import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import { writeFile, readFile, mkdir } from "fs/promises";
import path from "path";
import os from "os";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spec = body.spec;
    const format: "jpeg" | "vsdx" = body.format ?? "jpeg";
    const scale: number = Number(body.scale ?? 2.0);

    if (!spec || !spec.nodes) {
      return NextResponse.json({ error: "Missing 'spec' in request body" }, { status: 400 });
    }

    const tmpDir = path.join(os.tmpdir(), "diagram-export");
    await mkdir(tmpDir, { recursive: true });
    const id = randomUUID();
    const inputPath = path.join(tmpDir, `${id}.json`);

    let outputPath: string;
    let scriptPath: string;
    let args: string[];

    if (format === "jpeg") {
      outputPath = path.join(tmpDir, `${id}.jpg`);
      scriptPath = path.join(process.cwd(), "scripts", "render_jpeg.py");
      args = [scriptPath, inputPath, outputPath, "--scale", String(scale), "--format", "jpeg"];
    } else {
      outputPath = path.join(tmpDir, `${id}.vsdx`);
      scriptPath = path.join(process.cwd(), "scripts", "vsdx_gen.py");
      args = [scriptPath, inputPath, outputPath];
    }

    await writeFile(inputPath, JSON.stringify(spec));

    const result = await runPython(args);
    if (!result.ok) {
      return NextResponse.json(
        { error: "Export script failed", stderr: result.stderr, stdout: result.stdout },
        { status: 500 },
      );
    }

    const fileBuffer = await readFile(outputPath);
    const contentType = format === "jpeg" ? "image/jpeg" : "application/vnd.ms-visio";
    const filename = (spec.title ?? "diagram").replace(/[^a-zA-Z0-9-_]+/g, "_") + (format === "jpeg" ? ".jpg" : ".vsdx");

    // Cleanup
    try { await writeFile(inputPath, "").catch(() => {}); } catch {}
    // Best-effort: leave the file for the response

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(fileBuffer.byteLength),
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

async function runPython(args: string[]): Promise<{ ok: boolean; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    // Prefer the venv python (has PIL and vsdx installed)
    const pythonBin = process.env.PYTHON_BIN || "/home/z/.venv/bin/python3";
    const proc = spawn(pythonBin, args, { cwd: process.cwd() });
    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (d) => (stdout += d.toString()));
    proc.stderr.on("data", (d) => (stderr += d.toString()));
    proc.on("close", (code) => {
      resolve({ ok: code === 0, stdout, stderr });
    });
    proc.on("error", (err) => {
      resolve({ ok: false, stdout, stderr: stderr + "\n" + err.message });
    });
  });
}
