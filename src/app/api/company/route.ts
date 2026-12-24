import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  findCompanyById,
  sanitizeCompanyForClient,
  updateCompanyRecord,
} from "@/lib/db/company-store";
import { companyProfileUpdateSchema } from "@/lib/validation";

export async function GET() {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const company = await findCompanyById(session.user.companyId);
    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }
    return NextResponse.json({ company: sanitizeCompanyForClient(company) });
  } catch (error) {
    console.error("GET /api/company error:", error);
    return NextResponse.json(
      { error: "Failed to load company profile." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = companyProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const updated = await updateCompanyRecord(
      session.user.companyId,
      parsed.data
    );
    return NextResponse.json({ company: sanitizeCompanyForClient(updated) });
  } catch (error) {
    console.error("PUT /api/company error:", error);
    return NextResponse.json(
      { error: "Failed to update company profile." },
      { status: 500 }
    );
  }
}
