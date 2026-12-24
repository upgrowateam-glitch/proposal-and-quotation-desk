import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  buildCompanySnapshot,
  findCompanyById,
  sanitizeCompanyForClient,
} from "@/lib/db/company-store";
import {
  createProposalForCompany,
  listProposalsForCompany,
} from "@/lib/db/proposal-store";
import { proposalPayloadSchema } from "@/lib/validation";

export async function GET() {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const proposals = await listProposalsForCompany(session.user.companyId);
    return NextResponse.json({ proposals });
  } catch (error) {
    console.error("GET /api/proposals error:", error);
    return NextResponse.json(
      { error: "Failed to load proposals from database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = proposalPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid proposal payload" },
        { status: 400 }
      );
    }

    const company = await findCompanyById(session.user.companyId);
    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const snapshot = buildCompanySnapshot(sanitizeCompanyForClient(company));
    const created = await createProposalForCompany({
      companyId: session.user.companyId,
      companyEmail: session.user.email,
      companySnapshot: snapshot,
      data: {
        ...parsed.data,
        items: parsed.data.items.map((item) => ({
          ...item,
          proposalId: "",
        })),
      },
    });

    return NextResponse.json({ proposal: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/proposals error:", error);
    return NextResponse.json(
      { error: "Failed to save proposal." },
      { status: 500 }
    );
  }
}
