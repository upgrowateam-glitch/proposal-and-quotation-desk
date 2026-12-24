import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { auth } from "@/auth";
import {
  getProposalForCompany,
  updateProposalForCompany,
} from "@/lib/db/proposal-store";

const shareEmailSchema = z.object({
  toEmail: z.string().trim().email("Please enter a valid recipient email"),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(5000),
  attachmentName: z.string().trim().min(1).max(150),
  attachmentBase64: z.string().min(1),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "ProposalDesk <onboarding@resend.dev>";

  if (!resendApiKey) {
    return NextResponse.json(
      {
        error:
          "Email sending is not configured yet. Please add RESEND_API_KEY in your environment variables.",
      },
      { status: 500 }
    );
  }

  try {
    const { id } = await context.params;
    const proposal = await getProposalForCompany(id, session.user.companyId);
    if (!proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = shareEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email payload" },
        { status: 400 }
      );
    }

    const cleanBase64 = parsed.data.attachmentBase64.replace(
      /^data:[^;]+;base64,/,
      ""
    );

    const resend = new Resend(resendApiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [parsed.data.toEmail],
      replyTo: proposal.companySnapshot.contactEmail || session.user.email,
      subject: parsed.data.subject,
      text: parsed.data.message,
      attachments: [
        {
          filename: parsed.data.attachmentName,
          content: Buffer.from(cleanBase64, "base64"),
        },
      ],
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || "Resend failed to send email." },
        { status: 502 }
      );
    }

    if (proposal.status === "draft") {
      await updateProposalForCompany({
        proposalId: id,
        companyId: session.user.companyId,
        data: { status: "shared" },
      });
    }

    return NextResponse.json({
      success: true,
      emailId: data?.id ?? null,
    });
  } catch (error) {
    console.error("POST /api/proposals/[id]/share-email error:", error);
    return NextResponse.json(
      { error: "Failed to send quotation email." },
      { status: 500 }
    );
  }
}
