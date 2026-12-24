import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { listProposalsForCompany } from "@/lib/db/proposal-store";
import { ProposalsListClient } from "@/components/ProposalsListClient";

export default async function AllProposalsPage() {
  const session = await auth();
  if (!session?.user?.companyId) redirect("/login");

  const proposals = await listProposalsForCompany(session.user.companyId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17251F]">All Proposals</h1>
        <p className="text-sm text-[#5C6F66]">
          Search, filter, open, edit, or delete your company&apos;s saved
          proposals and quotations.
        </p>
      </div>

      <ProposalsListClient initialProposals={proposals} />
    </div>
  );
}
