import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getWorkspaceActivity } from "@/services/activity.service";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    if (!workspaceId) return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });

    const activity = await getWorkspaceActivity(workspaceId);
    return NextResponse.json({ data: activity });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
