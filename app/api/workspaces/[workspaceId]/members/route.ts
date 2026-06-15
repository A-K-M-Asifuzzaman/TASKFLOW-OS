import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { inviteMemberSchema } from "@/lib/validations/workspace";
import { inviteMember, removeMember } from "@/services/workspace.service";

type Params = { params: { workspaceId: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = inviteMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const member = await inviteMember(
      params.workspaceId,
      session.user.id,
      parsed.data.email,
      parsed.data.role
    );
    return NextResponse.json({ data: member }, { status: 201 });
  } catch (error: any) {
    const knownErrors = ["User not found", "already a member", "permission"];
    if (knownErrors.some((e) => error.message?.includes(e))) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const session = await getAuth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { userId } = await req.json();
    await removeMember(params.workspaceId, session.user.id, userId);
    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message ?? "Internal server error" }, { status: 400 });
  }
}
