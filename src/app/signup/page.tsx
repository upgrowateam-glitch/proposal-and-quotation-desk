"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Building2, FileText, Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        setLoading(false);
        return;
      }

      const loginRes = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (loginRes?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error while creating your company workspace.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8E4] rounded-2xl shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#1D6B4C] flex items-center justify-center text-white">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#17251F]">ProposalDesk</h1>
            <p className="text-xs text-[#5C6F66]">Multi-Company Quotation Workspace</p>
          </div>
        </div>

        <h2 className="text-2xl font-semibold text-[#17251F] mb-1">
          Register your company
        </h2>
        <p className="text-sm text-[#5C6F66] mb-6">
          Each email gets an isolated workspace with its own branding, templates, and proposal history.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#17251F] mb-1.5">
              Company Name
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-[#5C6F66] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="ABC Interlocks"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E2E8E4] bg-white text-[#17251F] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6B4C]/25 focus:border-[#1D6B4C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#17251F] mb-1.5">
              Company Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#5C6F66] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="companya@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E2E8E4] bg-white text-[#17251F] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6B4C]/25 focus:border-[#1D6B4C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#17251F] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#5C6F66] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E2E8E4] bg-white text-[#17251F] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6B4C]/25 focus:border-[#1D6B4C]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1D6B4C] hover:bg-[#16543B] text-white font-medium text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
          >
            <span>{loading ? "Creating workspace..." : "Create Company Workspace"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E2E8E4]" />
          <span className="text-xs text-[#5C6F66] uppercase tracking-wider">or</span>
          <div className="h-px flex-1 bg-[#E2E8E4]" />
        </div>

        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="w-full py-2.5 px-4 rounded-lg border border-[#E2E8E4] hover:bg-[#F5F7F5] text-[#17251F] font-medium text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <span>Sign up with Google</span>
        </button>

        <p className="mt-6 text-center text-sm text-[#5C6F66]">
          Already registered?{" "}
          <Link href="/login" className="text-[#1D6B4C] font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
