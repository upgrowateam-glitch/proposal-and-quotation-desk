import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  findCompanyById,
  sanitizeCompanyForClient,
} from "@/lib/db/company-store";
import { CompanyProfileForm } from "@/components/CompanyProfileForm";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.companyId) redirect("/login");

  const company = await findCompanyById(session.user.companyId);
  if (!company) redirect("/login");

  const safeCompany = sanitizeCompanyForClient(company);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#17251F]">Workspace Settings</h1>
        <p className="text-sm text-[#5C6F66]">
          Manage your independent company workspace preferences and quotation defaults.
        </p>
      </div>

      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
        <div>
          <span className="text-xs text-[#5C6F66] block">Workspace ID</span>
          <span className="font-mono text-xs text-[#17251F]">
            {safeCompany.companyId}
          </span>
        </div>
        <div>
          <span className="text-xs text-[#5C6F66] block">Account Email</span>
          <span className="font-medium text-[#17251F]">{safeCompany.email}</span>
        </div>
        <div>
          <span className="text-xs text-[#5C6F66] block">Auth Method</span>
          <span className="capitalize font-medium text-[#17251F]">
            {safeCompany.authProvider}
          </span>
        </div>
      </div>

      <CompanyProfileForm initialCompany={safeCompany} mode="settings" />
    </div>
  );
}
