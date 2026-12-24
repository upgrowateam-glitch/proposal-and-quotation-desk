import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  deleteProposalForCompany,
  getProposalForCompany,
  updateProposalForCompany,
} from "@/lib/db/proposal-store";
import { proposalPayloadSchema } from "@/lib/validation";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const proposal = await getProposalForCompany(id, session.user.companyId);
    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }
    return NextResponse.json({ proposal });
  } catch (error) {
    console.error("GET /api/proposals/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch proposal." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = proposalPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid proposal payload" },
        { status: 400 }
      );
    }

    const updated = await updateProposalForCompany({
      proposalId: id,
      companyId: session.user.companyId,
      data: {
        ...parsed.data,
        items: parsed.data.items.map((item) => ({
          ...item,
          proposalId: id,
        })),
      },
    });

    return NextResponse.json({ proposal: updated });
  } catch (error) {
    console.error("PUT /api/proposals/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update proposal." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await deleteProposalForCompany(id, session.user.companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/proposals/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete proposal." },
      { status: 500 }
    );
  }
}
