import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.MOZAMBIQUE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `https://api.mozambiquehe.re/maprotation?version=2&auth=${apiKey}`,
      { next: { revalidate: 30 } }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch map rotation" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch map rotation" }, { status: 500 });
  }
}
