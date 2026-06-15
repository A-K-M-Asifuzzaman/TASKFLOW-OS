import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { updateTaskSchema } from "@/lib/validations/task";
import { getTaskById, updateTask, deleteTask } from "@/services/task.service";

type Params = { params: { taskId: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const task = await getTaskById(params.taskId, session.user.id);
    if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ data: task });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const task = await updateTask(params.taskId, session.user.id, parsed.data);
    return NextResponse.json({ data: task });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await deleteTask(params.taskId, session.user.id);
    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? "Internal server error" }, { status: 500 });
  }
}
