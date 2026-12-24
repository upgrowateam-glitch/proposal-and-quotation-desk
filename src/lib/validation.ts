import { z } from "zod";

export const signUpSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters")
    .max(120, "Company name is too long"),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long"),
});

export const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

const MAX_IMAGE_DATA_URL_LENGTH = 45000; // Fits safely inside a Google Sheets cell (50k char limit)

export const safeImageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("https://")) return val.length <= 2048;
      if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(val)) {
        return val.length <= MAX_IMAGE_DATA_URL_LENGTH;
      }
      return false;
    },
    {
      message:
        "Image must be a valid HTTPS URL or compressed PNG/JPEG/WEBP/SVG data URL under ~33KB.",
    }
  );

export const companyProfileUpdateSchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  logoUrl: safeImageUrlSchema.default(""),
  businessCategory: z.string().trim().max(100).default(""),
  tagline: z.string().trim().max(160).default(""),
  address: z.string().trim().max(500).default(""),
  phone: z.string().trim().max(40).default(""),
  whatsapp: z.string().trim().max(40).default(""),
  contactEmail: z.string().trim().max(120).default(""),
  website: z.string().trim().max(200).default(""),
  gstNumber: z.string().trim().max(50).default(""),
  signatureUrl: safeImageUrlSchema.default(""),
  defaultCurrency: z.string().trim().min(3).max(5).default("INR"),
  defaultTerms: z.string().trim().max(3000).default(""),
  defaultTemplateId: z
    .enum([
      "classic-order-form",
      "modern-quotation",
      "service-proposal",
      "business-proposal",
      "construction-material",
      "product-sales",
      "detailed-professional",
    ])
    .default("classic-order-form"),
});

export const proposalItemSchema = z.object({
  itemId: z.string().min(1),
  sortOrder: z.number().int().min(0),
  name: z.string().trim().max(200).default(""),
  description: z.string().trim().max(1000).default(""),
  workDetails: z.string().trim().max(1000).optional().default(""),
  areaSqFt: z.number().min(0).default(0),
  quantity: z.number().min(0).default(1),
  unit: z.string().trim().max(30).default("Nos"),
  rate: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
  amount: z.number().min(0).default(0),
});

export const proposalPayloadSchema = z.object({
  templateId: z.enum([
    "classic-order-form",
    "modern-quotation",
    "service-proposal",
    "business-proposal",
    "construction-material",
    "product-sales",
    "detailed-professional",
  ]),
  referenceNumber: z.string().trim().min(1).max(60),
  title: z.string().trim().max(200).default("Quotation"),
  proposalDate: z.string().trim().min(1),
  validityDate: z.string().trim().default(""),
  status: z.enum(["draft", "sent", "shared", "accepted", "rejected"]).default("draft"),
  currency: z.string().trim().min(3).max(5).default("INR"),
  customerName: z.string().trim().min(1, "Customer name is required").max(150),
  customerPhone: z.string().trim().max(40).default(""),
  customerWhatsapp: z.string().trim().max(40).default(""),
  customerEmail: z.string().trim().max(150).default(""),
  customerAddress: z.string().trim().max(500).default(""),
  proposalDescription: z.string().trim().max(3000).default(""),
  scopeOfWork: z.string().trim().max(4000).default(""),
  notes: z.string().trim().max(2000).default(""),
  termsAndConditions: z.string().trim().max(3000).default(""),
  paymentInfo: z.string().trim().max(1000).default(""),
  deliveryInfo: z.string().trim().max(1000).default(""),
  discountType: z.enum(["flat", "percent"]).default("flat"),
  discountValue: z.number().min(0).default(0),
  taxRate: z.number().min(0).max(100).default(0),
  labourCharges: z.number().min(0).default(0),
  additionalCharges: z.number().min(0).default(0),
  items: z.array(proposalItemSchema).min(1, "At least one item is required"),
});
