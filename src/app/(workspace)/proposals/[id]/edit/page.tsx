import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  buildCompanySnapshot,
  findCompanyById,
  sanitizeCompanyForClient,
} from "@/lib/db/company-store";
import { getProposalForCompany } from "@/lib/db/proposal-store";
import { ProposalEditor } from "@/components/ProposalEditor";

export default async function EditProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.companyId) redirect("/login");

  const { id } = await params;
  const [company, proposal] = await Promise.all([
    findCompanyById(session.user.companyId),
    getProposalForCompany(id, session.user.companyId),
  ]);

  if (!company) redirect("/login");
  if (!proposal) notFound();

  const latestSnapshot = buildCompanySnapshot(sanitizeCompanyForClient(company));

  return (
    <ProposalEditor
      initialProposal={proposal}
      latestCompanySnapshot={latestSnapshot}
      isNew={false}
    />
  );
}
