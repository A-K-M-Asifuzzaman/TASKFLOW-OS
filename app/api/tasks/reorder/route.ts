import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { z } from "zod";
import { reorderTasks } from "@/services/task.service";

const reorderSchema = z.object({
  projectId: z.string().cuid(),
  updates: z.array(
    z.object({
      taskId: z.string().cuid(),
      newStatus: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]),
      newOrder: z.number(),
    })
  ),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    await reorderTasks(parsed.data.projectId, session.user.id, parsed.data.updates);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? "Internal server error" }, { status: 500 });
  }
}
