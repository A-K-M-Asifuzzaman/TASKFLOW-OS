import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { updateWorkspaceSchema } from "@/lib/validations/workspace";
import {
  getWorkspaceById,
  updateWorkspace,
  deleteWorkspace,
} from "@/services/workspace.service";

type Params = { params: { workspaceId: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const workspace = await getWorkspaceById(params.workspaceId, session.user.id);
    if (!workspace) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ data: workspace });
  } catch (error) {
    console.error("[GET /workspaces/:id]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = updateWorkspaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const workspace = await updateWorkspace(params.workspaceId, session.user.id, parsed.data);
    return NextResponse.json({ data: workspace });
  } catch (error: any) {
    if (error.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await deleteWorkspace(params.workspaceId, session.user.id);
    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    if (error.message === "Unauthorized") return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
