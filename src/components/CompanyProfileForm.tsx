"use client";

import { useState, useRef } from "react";
import type { CompanyProfile } from "@/types/proposal";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import { processImageUpload } from "@/lib/image-upload";
import {
  Building2,
  Upload,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  PenTool,
} from "lucide-react";

type SafeCompany = Omit<CompanyProfile, "passwordHash">;

export function CompanyProfileForm({
  initialCompany,
  mode = "profile",
}: {
  initialCompany: SafeCompany;
  mode?: "profile" | "settings";
}) {
  const [form, setForm] = useState<SafeCompany>(initialCompany);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);

  async function handleFileSelect(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "logoUrl" | "signatureUrl"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    try {
      const dataUrl = await processImageUpload(
        file,
        field === "logoUrl" ? 400 : 360,
        field === "logoUrl" ? 200 : 140
      );
      setForm((prev) => ({ ...prev, [field]: dataUrl }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: form.companyName,
          logoUrl: form.logoUrl,
          businessCategory: form.businessCategory,
          tagline: form.tagline,
          address: form.address,
          phone: form.phone,
          whatsapp: form.whatsapp,
          contactEmail: form.contactEmail,
          website: form.website,
          gstNumber: form.gstNumber,
          signatureUrl: form.signatureUrl,
          defaultCurrency: form.defaultCurrency,
          defaultTerms: form.defaultTerms,
          defaultTemplateId: form.defaultTemplateId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save changes.");
        return;
      }
      setForm(data.company);
      setSuccessMsg(
        mode === "settings"
          ? "Workspace preferences saved."
          : "Company profile updated. Newly created proposals will use these details."
      );
    } catch {
      setErrorMsg("Network error while saving company profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {mode === "profile" && (
        <>
          {/* Branding: Logo & Signature */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-4 h-4 text-[#1D6B4C]" />
                <h2 className="font-semibold text-base text-[#17251F]">
                  Company Logo
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-xl border border-dashed border-[#C5D1CA] bg-[#F5F7F5] flex items-center justify-center overflow-hidden shrink-0">
                  {form.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.logoUrl}
                      alt="Company logo"
                      className="max-w-full max-h-full object-contain p-1"
                    />
                  ) : (
                    <span className="text-xs text-[#5C6F66] text-center px-2">
                      No Logo
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleFileSelect(e, "logoUrl")}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-lg bg-[#1D6B4C] hover:bg-[#16543B] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{form.logoUrl ? "Replace Logo" : "Upload Logo"}</span>
                    </button>
                    {form.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, logoUrl: "" }))}
                        className="px-3 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5C6F66]">
                    PNG, JPG, WEBP, or SVG. Automatically optimized for A4 PDF export.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <PenTool className="w-4 h-4 text-[#1D6B4C]" />
                <h2 className="font-semibold text-base text-[#17251F]">
                  Company Signature
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-32 h-24 rounded-xl border border-dashed border-[#C5D1CA] bg-[#F5F7F5] flex items-center justify-center overflow-hidden shrink-0">
                  {form.signatureUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.signatureUrl}
                      alt="Company signature"
                      className="max-w-full max-h-full object-contain p-1"
                    />
                  ) : (
                    <span className="text-xs text-[#5C6F66] text-center px-2">
                      No Signature
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    ref={sigInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleFileSelect(e, "signatureUrl")}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => sigInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-lg bg-[#1D6B4C] hover:bg-[#16543B] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {form.signatureUrl ? "Replace Signature" : "Upload Signature"}
                      </span>
                    </button>
                    {form.signatureUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, signatureUrl: "" }))
                        }
                        className="px-3 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5C6F66]">
                    Transparent PNG recommended for clean placement above signature line.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Business Details */}
          <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold text-base text-[#17251F]">
              Business Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.companyName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, companyName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Business Category / Subtitle
                </label>
                <input
                  type="text"
                  placeholder="e.g., Interlocks & Bricks, Construction, IT Services"
                  value={form.businessCategory}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, businessCategory: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  placeholder="e.g., Quality you can trust since 2010"
                  value={form.tagline}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, tagline: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Company Address
                </label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, address: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  placeholder="+91 9876543210"
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, whatsapp: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Business Email Address
                </label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, contactEmail: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Website
                </label>
                <input
                  type="text"
                  placeholder="https://yourcompany.com"
                  value={form.website}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, website: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  GST Number (Optional)
                </label>
                <input
                  type="text"
                  value={form.gstNumber}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, gstNumber: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Quotation Defaults (shown in both Profile & Settings) */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-base text-[#17251F]">
          Default Quotation Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Default Currency
            </label>
            <select
              value={form.defaultCurrency}
              onChange={(e) =>
                setForm((p) => ({ ...p, defaultCurrency: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm bg-white focus:outline-none focus:border-[#1D6B4C]"
            >
              {SUPPORTED_CURRENCIES.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Default Template
            </label>
            <select
              value={form.defaultTemplateId}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  defaultTemplateId: e.target.value as SafeCompany["defaultTemplateId"],
                }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm bg-white focus:outline-none focus:border-[#1D6B4C]"
            >
              <option value="classic-order-form">1. Classic Order Form</option>
              <option value="modern-quotation">2. Modern Quotation</option>
              <option value="service-proposal">3. Service Proposal</option>
              <option value="business-proposal">4. Business Proposal</option>
              <option value="construction-material">
                5. Construction & Material Quotation
              </option>
              <option value="product-sales">6. Product Sales Quotation</option>
              <option value="detailed-professional">
                7. Detailed Professional Quotation
              </option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#17251F] mb-1">
              Default Terms & Conditions
            </label>
            <textarea
              rows={4}
              value={form.defaultTerms}
              onChange={(e) =>
                setForm((p) => ({ ...p, defaultTerms: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-sm font-semibold inline-flex items-center gap-2 transition disabled:opacity-60 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </form>
  );
}
