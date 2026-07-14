import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

// GET /api/diagrams — list all saved diagrams
export async function GET() {
  try {
    const diagrams = await db.diagram.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        category: true,
        prompt: true,
        accuracy: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ diagrams });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

// POST /api/diagrams — save a new diagram
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spec = body.spec;
    if (!spec || !spec.nodes) {
      return NextResponse.json({ error: "Missing 'spec' in body" }, { status: 400 });
    }
    const created = await db.diagram.create({
      data: {
        title: spec.title ?? "Untitled",
        category: spec.category ?? "generic",
        prompt: spec.meta?.prompt ?? "",
        specJson: JSON.stringify(spec),
        accuracy: spec.meta?.score ?? 0,
      },
    });
    return NextResponse.json({ id: created.id, createdAt: created.createdAt });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
