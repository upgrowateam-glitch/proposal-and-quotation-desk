export type ProposalStatus = "draft" | "sent" | "shared" | "accepted" | "rejected";

export type TemplateId =
  | "classic-order-form"
  | "modern-quotation"
  | "service-proposal"
  | "business-proposal"
  | "construction-material"
  | "product-sales"
  | "detailed-professional";

export interface CompanyProfile {
  companyId: string;
  email: string; // Primary account identifier (lowercase)
  authProvider: "credentials" | "google" | "both";
  passwordHash?: string; // Stored ONLY on server, never sent to client
  companyName: string;
  logoUrl: string; // Validated base64 data URL or https URL
  businessCategory: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  contactEmail: string;
  website: string;
  gstNumber: string;
  signatureUrl: string; // Validated base64 data URL or https URL
  defaultCurrency: string; // e.g., "INR", "USD", "EUR", "GBP", "AED"
  defaultTerms: string;
  defaultTemplateId: TemplateId;
  createdAt: string;
  updatedAt: string;
}

/**
 * Snapshot of company info embedded in a proposal so future edits to
 * CompanyProfile never retroactively alter previously generated quotations.
 */
export interface CompanySnapshot {
  companyName: string;
  logoUrl: string;
  businessCategory: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  contactEmail: string;
  website: string;
  gstNumber: string;
  signatureUrl: string;
}

export interface ProposalItem {
  itemId: string;
  proposalId: string;
  sortOrder: number;
  name: string;
  description: string;
  workDetails?: string;
  areaSqFt: number;
  quantity: number;
  unit: string;
  rate: number;
  discount: number;
  amount: number;
}

export interface Proposal {
  proposalId: string;
  companyId: string;
  companyEmail: string;
  templateId: TemplateId;
  referenceNumber: string;
  title: string;
  proposalDate: string;
  validityDate: string;
  status: ProposalStatus;
  currency: string;
  // Customer details
  customerName: string;
  customerPhone: string;
  customerWhatsapp: string;
  customerEmail: string;
  customerAddress: string;
  // Proposal-specific narrative & terms
  proposalDescription: string;
  scopeOfWork: string;
  notes: string;
  termsAndConditions: string;
  paymentInfo: string;
  deliveryInfo: string;
  // Pricing & totals
  subtotal: number;
  discountType: "flat" | "percent";
  discountValue: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  labourCharges: number;
  additionalCharges: number;
  grandTotal: number;
  // Frozen company branding snapshot
  companySnapshot: CompanySnapshot;
  // Items (populated when reading full proposal)
  items: ProposalItem[];
  createdAt: string;
  updatedAt: string;
}

export interface TemplateMetadata {
  id: TemplateId;
  name: string;
  category: string;
  description: string;
  bestFor: string;
  accentColor: string;
  badge?: string;
}
