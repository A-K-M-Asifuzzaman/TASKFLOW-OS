import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { createProjectSchema } from "@/lib/validations/project";
import { createProject } from "@/services/project.service";
import { getWorkspaceProjects } from "@/services/project.service";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    if (!workspaceId) return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });

    const projects = await getWorkspaceProjects(workspaceId, session.user.id);
    return NextResponse.json({ data: projects });
  } catch (error) {
    console.error("[GET /projects]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const project = await createProject(session.user.id, parsed.data);
    return NextResponse.json({ data: project }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? "Internal server error" }, { status: 500 });
  }
}
