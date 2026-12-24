import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  findCompanyById,
  sanitizeCompanyForClient,
} from "@/lib/db/company-store";
import { CompanyProfileForm } from "@/components/CompanyProfileForm";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.companyId) redirect("/login");

  const company = await findCompanyById(session.user.companyId);
  if (!company) redirect("/login");

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#17251F]">Company Profile</h1>
        <p className="text-sm text-[#5C6F66]">
          Customize your company branding, logo, signature, and contact details.
          Changes automatically apply to newly created proposals without modifying past ones.
        </p>
      </div>

      <CompanyProfileForm
        initialCompany={sanitizeCompanyForClient(company)}
        mode="profile"
      />
    </div>
  );
}
