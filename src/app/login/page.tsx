"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FileText, Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCredentialsLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please check your credentials.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Something went wrong while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    await signIn("google", { callbackUrl: "/dashboard" });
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

        <h2 className="text-2xl font-semibold text-[#17251F] mb-1">Welcome back</h2>
        <p className="text-sm text-[#5C6F66] mb-6">
          Sign in to access your company&apos;s proposals and templates.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCredentialsLogin} className="space-y-4">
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E2E8E4] bg-white text-[#17251F] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6B4C]/25 focus:border-[#1D6B4C]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1D6B4C] hover:bg-[#16543B] text-white font-medium text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
          >
            <span>{loading ? "Signing in..." : "Sign In"}</span>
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
          onClick={handleGoogleLogin}
          className="w-full py-2.5 px-4 rounded-lg border border-[#E2E8E4] hover:bg-[#F5F7F5] text-[#17251F] font-medium text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <span>Continue with Google</span>
        </button>

        <p className="mt-6 text-center text-sm text-[#5C6F66]">
          New company on ProposalDesk?{" "}
          <Link href="/signup" className="text-[#1D6B4C] font-semibold hover:underline">
            Create company account
          </Link>
        </p>
      </div>
    </div>
  );
}
