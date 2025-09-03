import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const apiUrl = process.env.INPAINT_API_URL as string;
    if (!apiUrl) {
      return NextResponse.json({ error: "INPAINT_API_URL is not set" }, { status: 500 });
    }

    const r = await fetch(apiUrl, {
      method: "POST",
      body: formData,
    });

    // If Space returns non-200, bubble it up
    if (!r.ok) {
      const text = await r.text();
      return NextResponse.json({ error: `Upstream ${r.status}: ${text}` }, { status: r.status });
    }

    // Expect JSON with image_base64
    const j = await r.json();
    return NextResponse.json(j);
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Proxy error" }, { status: 500 });
  }
}