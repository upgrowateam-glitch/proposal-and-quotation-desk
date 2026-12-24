import crypto from "crypto";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  buildCompanySnapshot,
  findCompanyById,
  sanitizeCompanyForClient,
} from "@/lib/db/company-store";
import { ProposalEditor } from "@/components/ProposalEditor";
import type { Proposal, TemplateId } from "@/types/proposal";

const VALID_TEMPLATES: TemplateId[] = [
  "classic-order-form",
  "modern-quotation",
  "service-proposal",
  "business-proposal",
  "construction-material",
  "product-sales",
  "detailed-professional",
];

export default async function NewProposalPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.companyId) redirect("/login");

  const company = await findCompanyById(session.user.companyId);
  if (!company) redirect("/login");

  const safeCompany = sanitizeCompanyForClient(company);
  const snapshot = buildCompanySnapshot(safeCompany);
  const params = await searchParams;

  const selectedTemplate = VALID_TEMPLATES.includes(
    params.template as TemplateId
  )
    ? (params.template as TemplateId)
    : safeCompany.defaultTemplateId;

  const today = new Date().toISOString().slice(0, 10);
  const validUntil = new Date(Date.now() + 14 * 86400000)
    .toISOString()
    .slice(0, 10);

  const initialProposal: Proposal = {
    proposalId: "new",
    companyId: safeCompany.companyId,
    companyEmail: safeCompany.email,
    templateId: selectedTemplate,
    referenceNumber: `QTN-${Math.floor(1000 + Math.random() * 9000)}`,
    title: "Quotation",
    proposalDate: today,
    validityDate: validUntil,
    status: "draft",
    currency: safeCompany.defaultCurrency || "INR",
    customerName: "",
    customerPhone: "",
    customerWhatsapp: "",
    customerEmail: "",
    customerAddress: "",
    proposalDescription: "",
    scopeOfWork: "",
    notes: "",
    termsAndConditions: safeCompany.defaultTerms || "",
    paymentInfo: "",
    deliveryInfo: "",
    subtotal: 0,
    discountType: "flat",
    discountValue: 0,
    discountAmount: 0,
    taxRate: 0,
    taxAmount: 0,
    labourCharges: 0,
    additionalCharges: 0,
    grandTotal: 0,
    companySnapshot: snapshot,
    items: [
      {
        itemId: `item_${crypto.randomUUID()}`,
        proposalId: "new",
        sortOrder: 0,
        name: "",
        description: "",
        workDetails: "",
        areaSqFt: 0,
        quantity: 1,
        unit: "Nos",
        rate: 0,
        discount: 0,
        amount: 0,
      },
    ],
    createdAt: "",
    updatedAt: "",
  };

  return (
    <ProposalEditor
      initialProposal={initialProposal}
      latestCompanySnapshot={snapshot}
      isNew={true}
    />
  );
}
