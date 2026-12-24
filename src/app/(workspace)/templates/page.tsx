import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  buildCompanySnapshot,
  findCompanyById,
  sanitizeCompanyForClient,
} from "@/lib/db/company-store";
import { TemplateGalleryClient } from "@/components/TemplateGalleryClient";

export default async function TemplatesPage() {
  const session = await auth();
  if (!session?.user?.companyId) redirect("/login");

  const company = await findCompanyById(session.user.companyId);
  if (!company) redirect("/login");

  const safe = sanitizeCompanyForClient(company);
  const snapshot = buildCompanySnapshot(safe);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17251F]">
          Proposal &amp; Quotation Templates
        </h1>
        <p className="text-sm text-[#5C6F66]">
          Preview all 7+ templates populated with your company branding, then start
          a quotation with one click.
        </p>
      </div>

      <TemplateGalleryClient
        snapshot={snapshot}
        currency={safe.defaultCurrency}
        terms={safe.defaultTerms}
        defaultTemplateId={safe.defaultTemplateId}
      />
    </div>
  );
}
