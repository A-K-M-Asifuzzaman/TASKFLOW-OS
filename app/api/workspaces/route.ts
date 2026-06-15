import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { createWorkspaceSchema } from "@/lib/validations/workspace";
import { createWorkspace, getUserWorkspaces } from "@/services/workspace.service";

export async function GET() {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const workspaces = await getUserWorkspaces(session.user.id);
    return NextResponse.json({ data: workspaces });
  } catch (error) {
    console.error("[GET /workspaces]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = createWorkspaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const workspace = await createWorkspace(session.user.id, parsed.data);
    return NextResponse.json({ data: workspace }, { status: 201 });
  } catch (error) {
    console.error("[POST /workspaces]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
