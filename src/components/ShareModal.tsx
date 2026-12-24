"use client";

import { useState } from "react";
import type { Proposal } from "@/types/proposal";
import { formatMoney } from "@/lib/currency";
import {
  exportElementAsImage,
  exportElementAsPdf,
  generatePdfBase64,
  generatePngBase64,
} from "@/lib/export/document-export";
import {
  X,
  MessageCircle,
  Mail,
  Download,
  ExternalLink,
  Send,
  CheckCircle2,
  AlertCircle,
  Info,
} from "lucide-react";

export function ShareModal({
  proposal,
  previewRef,
  initialTab = "whatsapp",
  initialFormat = "pdf",
  onClose,
}: {
  proposal: Proposal;
  previewRef: React.RefObject<HTMLDivElement | null>;
  initialTab?: "whatsapp" | "email";
  initialFormat?: "pdf" | "png";
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"whatsapp" | "email">(initialTab);
  const [waNumber, setWaNumber] = useState(
    proposal.customerWhatsapp || proposal.customerPhone || ""
  );
  const [emailTo, setEmailTo] = useState(proposal.customerEmail || "");
  const [emailSubject, setEmailSubject] = useState(
    `Quotation ${proposal.referenceNumber} from ${proposal.companySnapshot.companyName}`
  );
  const [emailMessage, setEmailMessage] = useState(
    `Hello ${proposal.customerName},\n\nPlease find attached your quotation from ${proposal.companySnapshot.companyName}.\n\nQuotation Reference: ${proposal.referenceNumber}\nTotal Amount: ${formatMoney(proposal.grandTotal, proposal.currency)}\n\nThank you,\n${proposal.companySnapshot.companyName}`
  );
  const [attachmentType, setAttachmentType] = useState<"pdf" | "png">(
    initialFormat
  );
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const waMessage = `Hello ${proposal.customerName},\n\nPlease find your quotation from ${proposal.companySnapshot.companyName}.\nQuotation Reference: ${proposal.referenceNumber}\nTotal Amount: ${formatMoney(proposal.grandTotal, proposal.currency)}\n\nThank you.\n${proposal.companySnapshot.companyName}`;

  const fileBase = `${proposal.referenceNumber}_${proposal.customerName || "Quotation"}`;

  async function handleDownloadFile(type: "pdf" | "png") {
    if (!previewRef.current) return;
    setErrorMsg("");
    try {
      if (type === "pdf") {
        await exportElementAsPdf(previewRef.current, fileBase);
      } else {
        await exportElementAsImage(previewRef.current, fileBase, "png");
      }
    } catch {
      setErrorMsg("Failed to generate quotation file.");
    }
  }

  function handleOpenWhatsApp() {
    const digits = waNumber.replace(/[^\d]/g, "");
    if (!digits) {
      setErrorMsg("Please enter a valid WhatsApp phone number with country code.");
      return;
    }
    setErrorMsg("");
    const url = `https://wa.me/${digits}?text=${encodeURIComponent(waMessage)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handleSendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!previewRef.current) return;
    if (!proposal.proposalId || proposal.proposalId === "new") {
      setErrorMsg("Please save the proposal first before sending via email.");
      return;
    }

    setSending(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const attachmentBase64 =
        attachmentType === "pdf"
          ? await generatePdfBase64(previewRef.current)
          : await generatePngBase64(previewRef.current);

      const attachmentName = `${fileBase.replace(/[^a-zA-Z0-9_-]+/g, "_")}.${attachmentType}`;

      const res = await fetch(
        `/api/proposals/${proposal.proposalId}/share-email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            toEmail: emailTo,
            subject: emailSubject,
            message: emailMessage,
            attachmentName,
            attachmentBase64,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send email.");
        return;
      }

      setStatusMsg(`Quotation email sent successfully to ${emailTo}.`);
    } catch {
      setErrorMsg("Error preparing or sending quotation email.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8E4] rounded-2xl max-w-lg w-full overflow-hidden shadow-lg">
        <div className="px-5 py-4 border-b border-[#E2E8E4] flex items-center justify-between">
          <h3 className="font-bold text-base text-[#17251F]">
            Share Quotation ({proposal.referenceNumber})
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F5F7F5] text-[#5C6F66] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-[#E2E8E4] bg-[#F5F7F5]">
          <button
            type="button"
            onClick={() => {
              setTab("whatsapp");
              setErrorMsg("");
              setStatusMsg("");
            }}
            className={`py-3 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
              tab === "whatsapp"
                ? "bg-white text-[#1D6B4C] border-b-2 border-[#1D6B4C]"
                : "text-[#5C6F66]"
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp (wa.me)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("email");
              setErrorMsg("");
              setStatusMsg("");
            }}
            className={`py-3 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
              tab === "email"
                ? "bg-white text-[#1D6B4C] border-b-2 border-[#1D6B4C]"
                : "text-[#5C6F66]"
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Email with Attachment</span>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMsg}</span>
            </div>
          )}

          {tab === "whatsapp" ? (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  WhatsApp&apos;s official <code>wa.me</code> link pre-fills your
                  message, but does not allow automatic file attachments. Download
                  the PDF or image first, then attach it in the opened WhatsApp chat.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Customer WhatsApp Number (with country code)
                </label>
                <input
                  type="text"
                  placeholder="e.g., 919876543210"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Prepared Message Preview
                </label>
                <textarea
                  readOnly
                  rows={5}
                  value={waMessage}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] bg-[#F5F7F5] text-xs text-[#17251F]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await handleDownloadFile("pdf");
                    handleOpenWhatsApp();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Send PDF via WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await handleDownloadFile("png");
                    handleOpenWhatsApp();
                  }}
                  className="py-2.5 px-3 rounded-xl border border-[#1D6B4C] text-[#1D6B4C] hover:bg-[#1D6B4C]/5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Send Image via WhatsApp</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="w-full py-2 px-4 rounded-xl border border-[#E2E8E4] hover:bg-[#F5F7F5] text-[#17251F] text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open WhatsApp Chat Only (without downloading)</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSendEmail} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Recipient Email *
                </label>
                <input
                  type="email"
                  required
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="customer@example.com"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Attachment Format
                </label>
                <select
                  value={attachmentType}
                  onChange={(e) =>
                    setAttachmentType(e.target.value as "pdf" | "png")
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-sm bg-white focus:outline-none focus:border-[#1D6B4C]"
                >
                  <option value="pdf">A4 PDF Document (.pdf)</option>
                  <option value="png">High-Resolution Image (.png)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#17251F] mb-1">
                  Email Body *
                </label>
                <textarea
                  required
                  rows={5}
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2E8E4] text-xs focus:outline-none focus:border-[#1D6B4C]"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1D6B4C] hover:bg-[#16543B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? "Sending Email..." : "Send Quotation Email"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
