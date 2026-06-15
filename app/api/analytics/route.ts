import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getWorkspaceAnalytics } from "@/services/analytics.service";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    if (!workspaceId) return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });

    const analytics = await getWorkspaceAnalytics(workspaceId, session.user.id);
    return NextResponse.json({ data: analytics });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? "Internal server error" }, { status: 500 });
  }
}
