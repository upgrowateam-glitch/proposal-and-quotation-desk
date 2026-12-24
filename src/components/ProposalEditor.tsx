"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  CompanySnapshot,
  Proposal,
  ProposalItem,
  ProposalStatus,
  TemplateId,
} from "@/types/proposal";
import { TEMPLATE_REGISTRY } from "@/lib/templates/registry";
import { formatMoney, SUPPORTED_CURRENCIES } from "@/lib/currency";
import { ProposalRenderer } from "@/components/templates/ProposalRenderer";
import {
  exportElementAsImage,
  exportElementAsPdf,
} from "@/lib/export/document-export";
import { ShareModal } from "@/components/ShareModal";
import {
  Save,
  Download,
  Image as ImageIcon,
  MessageCircle,
  Mail,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  Edit3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

function recalculate(
  items: ProposalItem[],
  discountType: "flat" | "percent",
  discountValue: number,
  taxRate: number,
  labourCharges: number,
  additionalCharges: number
) {
  const updatedItems = items.map((item, index) => {
    const qty = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0;
    const rate = Number.isFinite(item.rate) ? Math.max(0, item.rate) : 0;
    const disc = Number.isFinite(item.discount) ? Math.max(0, item.discount) : 0;
    const amount = Number(Math.max(0, qty * rate - disc).toFixed(2));
    return { ...item, sortOrder: index, amount };
  });

  const subtotal = Number(
    updatedItems.reduce((sum, i) => sum + i.amount, 0).toFixed(2)
  );
  const discountAmount =
    discountType === "percent"
      ? Number(((subtotal * Math.max(0, discountValue)) / 100).toFixed(2))
      : Number(Math.max(0, discountValue).toFixed(2));

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number(
    ((taxableBase * Math.max(0, taxRate)) / 100).toFixed(2)
  );
  const grandTotal = Number(
    Math.max(
      0,
      taxableBase +
        taxAmount +
        Math.max(0, labourCharges) +
        Math.max(0, additionalCharges)
    ).toFixed(2)
  );

  return {
    items: updatedItems,
    subtotal,
    discountAmount,
    taxAmount,
    grandTotal,
  };
}

export function ProposalEditor({
  initialProposal,
  latestCompanySnapshot,
  isNew,
}: {
  initialProposal: Proposal;
  latestCompanySnapshot: CompanySnapshot;
  isNew: boolean;
}) {
  const router = useRouter();
  const previewRef = useRef<HTMLDivElement | null>(null);

  const [proposal, setProposal] = useState<Proposal>(initialProposal);
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [shareConfig, setShareConfig] = useState<{
    tab: "whatsapp" | "email";
    format: "pdf" | "png";
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const computedProposal = useMemo(() => {
    const totals = recalculate(
      proposal.items,
      proposal.discountType,
      proposal.discountValue,
      proposal.taxRate,
      proposal.labourCharges,
      proposal.additionalCharges
    );
    return {
      ...proposal,
      ...totals,
    };
  }, [proposal]);

  function updateField<K extends keyof Proposal>(key: K, value: Proposal[K]) {
    setProposal((prev) => ({ ...prev, [key]: value }));
  }

  function updateItem(index: number, patch: Partial<ProposalItem>) {
    setProposal((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], ...patch };
      return { ...prev, items: next };
    });
  }

  function addItem() {
    setProposal((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          itemId: `item_${crypto.randomUUID()}`,
          proposalId: prev.proposalId,
          sortOrder: prev.items.length,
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
    }));
  }

  function removeItem(index: number) {
    setProposal((prev) => {
      if (prev.items.length <= 1) return prev;
      return {
        ...prev,
        items: prev.items.filter((_, i) => i !== index),
      };
    });
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    setProposal((prev) => {
      if (target < 0 || target >= prev.items.length) return prev;
      const next = [...prev.items];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return { ...prev, items: next };
    });
  }

  async function handleSave(): Promise<Proposal | null> {
    if (!computedProposal.customerName.trim()) {
      setErrorMsg("Customer name is required.");
      return null;
    }

    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const payload = {
        templateId: computedProposal.templateId,
        referenceNumber: computedProposal.referenceNumber,
        title: computedProposal.title,
        proposalDate: computedProposal.proposalDate,
        validityDate: computedProposal.validityDate,
        status: computedProposal.status,
        currency: computedProposal.currency,
        customerName: computedProposal.customerName,
        customerPhone: computedProposal.customerPhone,
        customerWhatsapp: computedProposal.customerWhatsapp,
        customerEmail: computedProposal.customerEmail,
        customerAddress: computedProposal.customerAddress,
        proposalDescription: computedProposal.proposalDescription,
        scopeOfWork: computedProposal.scopeOfWork,
        notes: computedProposal.notes,
        termsAndConditions: computedProposal.termsAndConditions,
        paymentInfo: computedProposal.paymentInfo,
        deliveryInfo: computedProposal.deliveryInfo,
        discountType: computedProposal.discountType,
        discountValue: computedProposal.discountValue,
        taxRate: computedProposal.taxRate,
        labourCharges: computedProposal.labourCharges,
        additionalCharges: computedProposal.additionalCharges,
        items: computedProposal.items,
      };

      const url = isNew
        ? "/api/proposals"
        : `/api/proposals/${computedProposal.proposalId}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save proposal.");
        return null;
      }

      setProposal(data.proposal);
      setSuccessMsg("Proposal saved to Google Sheets.");
      if (isNew) {
        router.replace(`/proposals/${data.proposal.proposalId}/edit`);
      }
      return data.proposal as Proposal;
    } catch {
      setErrorMsg("Network error while saving proposal.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleExport(type: "pdf" | "png" | "jpeg") {
    if (!previewRef.current) return;
    setExporting(true);
    setErrorMsg("");
    const fileBase = `${computedProposal.referenceNumber}_${computedProposal.customerName || "Quotation"}`;
    try {
      if (type === "pdf") {
        await exportElementAsPdf(previewRef.current, fileBase);
      } else {
        await exportElementAsImage(previewRef.current, fileBase, type);
      }
    } catch {
      setErrorMsg("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Action Toolbar */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 sticky top-2 z-20 shadow-xs">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#17251F]">
              {isNew ? "Create Proposal" : `Edit ${computedProposal.referenceNumber}`}
            </h1>
            <p className="text-xs text-[#5C6F66]">
              Total:{" "}
              <span className="font-bold text-[#1D6B4C]">
                {formatMoney(computedProposal.grandTotal, computedProposal.currency)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setMobilePane((p) => (p === "edit" ? "preview" : "edit"))
            }
            className="xl:hidden px-3 py-2 rounded-xl border border-[#E2E8E4] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {mobilePane === "edit" ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Live Preview</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" />
                <span>Back to Editor</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport("pdf")}
            className="px-3 py-2 rounded-xl border border-[#E2E8E4] hover:bg-[#F5F7F5] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#1D6B4C]" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport("png")}
            className="px-3 py-2 rounded-xl border border-[#E2E8E4] hover:bg-[#F5F7F5] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#1D6B4C]" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExport("jpeg")}
            className="px-3 py-2 rounded-xl border border-[#E2E8E4] hover:bg-[#F5F7F5] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#1D6B4C]" />
            <span>JPG</span>
          </button>

          <button
            type="button"
            onClick={() => setShareConfig({ tab: "whatsapp", format: "pdf" })}
            className="px-3 py-2 rounded-xl border border-[#E2E8E4] hover:bg-[#F5F7F5] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setShareConfig({ tab: "email", format: "pdf" })}
            className="px-3 py-2 rounded-xl border border-[#E2E8E4] hover:bg-[#F5F7F5] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5 text-[#1D6B4C]" />
            <span>Email</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? "Saving..." : isNew ? "Save Proposal" : "Update Proposal"}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Split Editor + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Form Editor */}
        <div
          className={`xl:col-span-5 space-y-5 ${
            mobilePane === "preview" ? "hidden xl:block" : "block"
          }`}
        >
          {/* Step 1: Template & Status */}
          <section className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-[#17251F]">
                1. Template &amp; Document Info
              </h2>
              {!isNew && (
                <button
                  type="button"
                  onClick={() =>
                    updateField("companySnapshot", latestCompanySnapshot)
                  }
                  className="text-[11px] text-[#1D6B4C] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  title="Sync company logo/address from your current Company Profile"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Sync Profile</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Select Template
                </label>
                <select
                  value={proposal.templateId}
                  onChange={(e) =>
                    updateField("templateId", e.target.value as TemplateId)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm bg-white focus:outline-none focus:border-[#1D6B4C]"
                >
                  {TEMPLATE_REGISTRY.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Reference Number *
                </label>
                <input
                  type="text"
                  value={proposal.referenceNumber}
                  onChange={(e) =>
                    updateField("referenceNumber", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Status</label>
                <select
                  value={proposal.status}
                  onChange={(e) =>
                    updateField("status", e.target.value as ProposalStatus)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm bg-white"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="shared">Shared</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Proposal Date *
                </label>
                <input
                  type="date"
                  value={proposal.proposalDate}
                  onChange={(e) => updateField("proposalDate", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Validity Date
                </label>
                <input
                  type="date"
                  value={proposal.validityDate}
                  onChange={(e) => updateField("validityDate", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Proposal Title
                </label>
                <input
                  type="text"
                  value={proposal.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g., Interlock Supply & Paving"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Currency
                </label>
                <select
                  value={proposal.currency}
                  onChange={(e) => updateField("currency", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm bg-white"
                >
                  {SUPPORTED_CURRENCIES.map((cur) => (
                    <option key={cur.code} value={cur.code}>
                      {cur.code} ({cur.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Step 2: Customer Details */}
          <section className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#17251F]">
              2. Customer Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={proposal.customerName}
                  onChange={(e) => updateField("customerName", e.target.value)}
                  placeholder="M/s Kolathavayal Site"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone</label>
                <input
                  type="text"
                  value={proposal.customerPhone}
                  onChange={(e) => updateField("customerPhone", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={proposal.customerWhatsapp}
                  onChange={(e) =>
                    updateField("customerWhatsapp", e.target.value)
                  }
                  placeholder="919876543210"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={proposal.customerEmail}
                  onChange={(e) => updateField("customerEmail", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Address
                </label>
                <textarea
                  rows={2}
                  value={proposal.customerAddress}
                  onChange={(e) =>
                    updateField("customerAddress", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] text-sm"
                />
              </div>
            </div>
          </section>

          {/* Step 3 & 4: Items */}
          <section className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-[#17251F]">
                3. Line Items ({proposal.items.length})
              </h2>
              <button
                type="button"
                onClick={addItem}
                className="px-3 py-1.5 rounded-lg bg-[#1D6B4C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-3">
              {computedProposal.items.map((item, idx) => (
                <div
                  key={item.itemId}
                  className="p-3.5 rounded-xl border border-[#E2E8E4] bg-[#F5F7F5]/60 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1D6B4C]">
                      Item #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-white disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === computedProposal.items.length - 1}
                        className="p-1 rounded hover:bg-white disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        disabled={computedProposal.items.length <= 1}
                        className="p-1 rounded hover:bg-red-50 text-red-600 disabled:opacity-30 cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Item / Material / Service Name"
                      value={item.name}
                      onChange={(e) =>
                        updateItem(idx, { name: e.target.value })
                      }
                      className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-[#E2E8E4] bg-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(idx, { description: e.target.value })
                      }
                      className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-[#E2E8E4] bg-white text-xs"
                    />
                    <div>
                      <label className="block text-[10px] text-[#5C6F66] mb-0.5">
                        Qty
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(idx, {
                            quantity: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8E4] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C6F66] mb-0.5">
                        Area (Sq.Ft.)
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.areaSqFt}
                        onChange={(e) =>
                          updateItem(idx, {
                            areaSqFt: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8E4] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C6F66] mb-0.5">
                        Unit
                      </label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) =>
                          updateItem(idx, { unit: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8E4] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C6F66] mb-0.5">
                        Rate per Unit
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.rate}
                        onChange={(e) =>
                          updateItem(idx, {
                            rate: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8E4] bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#5C6F66] mb-0.5">
                        Item Discount
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={item.discount}
                        onChange={(e) =>
                          updateItem(idx, {
                            discount: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8E4] bg-white text-xs"
                      />
                    </div>
                    <div className="flex items-end justify-between px-2 py-1">
                      <span className="text-[11px] text-[#5C6F66]">Amount:</span>
                      <span className="text-xs font-bold text-[#17251F]">
                        {formatMoney(item.amount, computedProposal.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Step 5: Charges, Taxes & Discounts */}
          <section className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#17251F]">
              4. Discounts, Taxes &amp; Charges
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Discount Type</label>
                <select
                  value={proposal.discountType}
                  onChange={(e) =>
                    updateField(
                      "discountType",
                      e.target.value as "flat" | "percent"
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4] bg-white"
                >
                  <option value="flat">Flat Amount</option>
                  <option value="percent">Percentage (%)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Discount Value</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={proposal.discountValue}
                  onChange={(e) =>
                    updateField(
                      "discountValue",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Tax Rate (%)</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={proposal.taxRate}
                  onChange={(e) =>
                    updateField("taxRate", parseFloat(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Labour Charges</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={proposal.labourCharges}
                  onChange={(e) =>
                    updateField(
                      "labourCharges",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-medium mb-1">
                  Additional Charges
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={proposal.additionalCharges}
                  onChange={(e) =>
                    updateField(
                      "additionalCharges",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
            </div>
          </section>

          {/* Step 6: Additional Details & Terms */}
          <section className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#17251F]">
              5. Notes, Scope &amp; Terms
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">
                  Proposal Description (for Business Proposal)
                </label>
                <textarea
                  rows={2}
                  value={proposal.proposalDescription}
                  onChange={(e) =>
                    updateField("proposalDescription", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Scope of Work</label>
                <textarea
                  rows={2}
                  value={proposal.scopeOfWork}
                  onChange={(e) => updateField("scopeOfWork", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">
                  Payment Information
                </label>
                <input
                  type="text"
                  value={proposal.paymentInfo}
                  onChange={(e) => updateField("paymentInfo", e.target.value)}
                  placeholder="e.g., 50% advance, balance on delivery"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">
                  Delivery Information
                </label>
                <input
                  type="text"
                  value={proposal.deliveryInfo}
                  onChange={(e) => updateField("deliveryInfo", e.target.value)}
                  placeholder="e.g., Within 5 working days"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={proposal.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">
                  Terms &amp; Conditions
                </label>
                <textarea
                  rows={4}
                  value={proposal.termsAndConditions}
                  onChange={(e) =>
                    updateField("termsAndConditions", e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8E4]"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Live A4 Preview */}
        <div
          className={`xl:col-span-7 space-y-4 ${
            mobilePane === "edit" ? "hidden xl:block" : "block"
          }`}
        >
          <div className="bg-[#E6ECE8] border border-[#D3DDD6] rounded-2xl p-4 overflow-x-auto">
            <div className="flex justify-center min-w-[794px]">
              <div ref={previewRef} className="shadow-md bg-white">
                <ProposalRenderer proposal={computedProposal} />
              </div>
            </div>
          </div>

          {/* Bottom Quick-Send Action Bar (WhatsApp & Gmail PDF/Image) */}
          <div className="bg-white border border-[#E2E8E4] rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#17251F]">
                Quick Send Quotation (Choose PDF or Image)
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="px-4 py-2 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>
                  {saving
                    ? "Saving..."
                    : isNew
                      ? "Save Proposal"
                      : "Update Proposal"}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() =>
                  setShareConfig({ tab: "whatsapp", format: "pdf" })
                }
                className="py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                <span>WhatsApp (PDF)</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setShareConfig({ tab: "whatsapp", format: "png" })
                }
                className="py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                <span>WhatsApp (Image)</span>
              </button>

              <button
                type="button"
                onClick={() => setShareConfig({ tab: "email", format: "pdf" })}
                className="py-2.5 px-3 rounded-xl border border-[#E2E8E4] bg-[#F5F7F5] hover:bg-[#E8EEEA] text-[#17251F] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#1D6B4C]" />
                <span>Gmail / Email (PDF)</span>
              </button>

              <button
                type="button"
                onClick={() => setShareConfig({ tab: "email", format: "png" })}
                className="py-2.5 px-3 rounded-xl border border-[#E2E8E4] bg-[#F5F7F5] hover:bg-[#E8EEEA] text-[#17251F] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-[#1D6B4C]" />
                <span>Gmail / Email (Image)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {shareConfig && (
        <ShareModal
          proposal={computedProposal}
          previewRef={previewRef}
          initialTab={shareConfig.tab}
          initialFormat={shareConfig.format}
          onClose={() => setShareConfig(null)}
        />
      )}
    </div>
  );
}
