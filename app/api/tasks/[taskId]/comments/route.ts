import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { createCommentSchema } from "@/lib/validations/task";
import { addComment } from "@/services/task.service";
import { db } from "@/lib/db";

type Params = { params: { taskId: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const comments = await db.taskComment.findMany({
      where: { taskId: params.taskId },
      include: { author: { select: { id: true, name: true, email: true, image: true } } },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ data: comments });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = createCommentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const comment = await addComment(params.taskId, session.user.id, parsed.data.content);
    return NextResponse.json({ data: comment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? "Internal server error" }, { status: 500 });
  }
}
