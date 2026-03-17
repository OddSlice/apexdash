import { NextRequest, NextResponse } from "next/server";

const VALID_PLATFORMS = ["PC", "PS4", "X1"];

export async function GET(request: NextRequest) {
  const player = request.nextUrl.searchParams.get("name");
  const platform = request.nextUrl.searchParams.get("platform") ?? "PC";

  if (!player) {
    return NextResponse.json({ error: "Player name is required" }, { status: 400 });
  }

  if (!VALID_PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  }

  const apiKey = process.env.MOZAMBIQUE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `https://api.mozambiquehe.re/bridge?player=${encodeURIComponent(player)}&platform=${platform}&auth=${apiKey}`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) {
      if (res.status === 404) {
        return NextResponse.json({ error: "Player not found" }, { status: 404 });
      }
      return NextResponse.json(
        { error: "Failed to fetch player data" },
        { status: res.status }
      );
    }

    const data = await res.json();

    if (data.Error) {
      return NextResponse.json({ error: data.Error }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch player data" }, { status: 500 });
  }
}
