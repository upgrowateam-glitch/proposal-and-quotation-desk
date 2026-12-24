import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  FileText,
  ShieldCheck,
  LayoutTemplate,
  Download,
  Share2,
  ArrowRight,
} from "lucide-react";

export default async function HomePage() {
  const session = await auth();
  if (session?.user?.companyId) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#F5F7F5] text-[#17251F] flex flex-col">
      <header className="bg-white border-b border-[#E2E8E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1D6B4C] flex items-center justify-center text-white">
              <FileText className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">ProposalDesk</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#17251F] hover:bg-[#F5F7F5] transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[#1D6B4C] hover:bg-[#16543B] text-white transition"
            >
              Register Company
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D9F06B]/40 text-[#17251F] text-xs font-semibold mb-5 border border-[#1D6B4C]/15">
            Multi-Company Proposal & Quotation Platform
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#17251F] leading-tight mb-5">
            Professional quotations & proposals for every independent business.
          </h1>
          <p className="text-lg text-[#5C6F66] mb-8 leading-relaxed">
            Register your company workspace, customize your logo and signature, choose
            from 7+ industry-tailored templates, export crisp A4 PDFs or images, and
            share instantly via WhatsApp or Email.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="px-6 py-3 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white font-semibold text-sm inline-flex items-center gap-2 transition"
            >
              <span>Create Company Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="px-6 py-3 rounded-xl bg-white border border-[#E2E8E4] hover:bg-[#F5F7F5] text-[#17251F] font-semibold text-sm transition"
            >
              Sign In to Existing Account
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-16">
          {[
            {
              icon: ShieldCheck,
              title: "Isolated Workspaces",
              desc: "Each company email has strict server-side data separation.",
            },
            {
              icon: LayoutTemplate,
              title: "7+ Distinct Templates",
              desc: "Order forms, modern quotes, construction, service & sales.",
            },
            {
              icon: Download,
              title: "A4 PDF & Image Export",
              desc: "Pixel-accurate downloadable PDFs and high-res PNG/JPGs.",
            },
            {
              icon: Share2,
              title: "WhatsApp & Email",
              desc: "Pre-filled wa.me links and direct email delivery with attachments.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-[#E2E8E4] rounded-2xl p-5"
              >
                <div className="w-10 h-10 rounded-xl bg-[#1D6B4C]/10 text-[#1D6B4C] flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-sm text-[#17251F] mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-[#5C6F66] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
