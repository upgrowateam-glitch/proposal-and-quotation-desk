import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { signUpSchema } from "@/lib/validation";
import { createCompanyRecord, findCompanyByEmail } from "@/lib/db/company-store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = signUpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { companyName, email, password } = parsed.data;
    const existing = await findCompanyByEmail(email);

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const company = await createCompanyRecord({
      email,
      companyName,
      authProvider: "credentials",
      passwordHash,
    });

    return NextResponse.json(
      {
        message: "Company workspace created successfully.",
        company: {
          companyId: company.companyId,
          email: company.email,
          companyName: company.companyName,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
