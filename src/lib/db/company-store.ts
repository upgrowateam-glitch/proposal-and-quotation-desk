import type { CompanyProfile, CompanySnapshot, TemplateId } from "@/types/proposal";
import {
  appendSheetRow,
  ensureSheetHeaders,
  getSheetRows,
  updateSheetRow,
} from "@/lib/db/sheets-client";

const COMPANIES_TAB = "Companies";

export const COMPANY_HEADERS = [
  "companyId",
  "email",
  "authProvider",
  "passwordHash",
  "companyName",
  "logoUrl",
  "businessCategory",
  "tagline",
  "address",
  "phone",
  "whatsapp",
  "contactEmail",
  "website",
  "gstNumber",
  "signatureUrl",
  "defaultCurrency",
  "defaultTerms",
  "defaultTemplateId",
  "createdAt",
  "updatedAt",
] as const;

function rowToCompany(row: string[]): CompanyProfile {
  return {
    companyId: row[0] ?? "",
    email: (row[1] ?? "").trim().toLowerCase(),
    authProvider:
      (row[2] as CompanyProfile["authProvider"]) || "credentials",
    passwordHash: row[3] || undefined,
    companyName: row[4] ?? "",
    logoUrl: row[5] ?? "",
    businessCategory: row[6] ?? "",
    tagline: row[7] ?? "",
    address: row[8] ?? "",
    phone: row[9] ?? "",
    whatsapp: row[10] ?? "",
    contactEmail: row[11] ?? "",
    website: row[12] ?? "",
    gstNumber: row[13] ?? "",
    signatureUrl: row[14] ?? "",
    defaultCurrency: row[15] || "INR",
    defaultTerms: row[16] ?? "",
    defaultTemplateId:
      (row[17] as TemplateId) || "classic-order-form",
    createdAt: row[18] ?? "",
    updatedAt: row[19] ?? "",
  };
}

function companyToRow(c: CompanyProfile): string[] {
  return [
    c.companyId,
    c.email.trim().toLowerCase(),
    c.authProvider,
    c.passwordHash ?? "",
    c.companyName,
    c.logoUrl,
    c.businessCategory,
    c.tagline,
    c.address,
    c.phone,
    c.whatsapp,
    c.contactEmail,
    c.website,
    c.gstNumber,
    c.signatureUrl,
    c.defaultCurrency,
    c.defaultTerms,
    c.defaultTemplateId,
    c.createdAt,
    c.updatedAt,
  ];
}

export function sanitizeCompanyForClient(
  company: CompanyProfile
): Omit<CompanyProfile, "passwordHash"> {
  const { passwordHash: _removed, ...safe } = company;
  void _removed;
  return safe;
}

export function buildCompanySnapshot(
  company: Omit<CompanyProfile, "passwordHash">
): CompanySnapshot {
  return {
    companyName: company.companyName,
    logoUrl: company.logoUrl,
    businessCategory: company.businessCategory,
    tagline: company.tagline,
    address: company.address,
    phone: company.phone,
    whatsapp: company.whatsapp,
    contactEmail: company.contactEmail || company.email,
    website: company.website,
    gstNumber: company.gstNumber,
    signatureUrl: company.signatureUrl,
  };
}

export async function findCompanyByEmail(
  email: string
): Promise<CompanyProfile | null> {
  await ensureSheetHeaders(COMPANIES_TAB, COMPANY_HEADERS);
  const normalized = email.trim().toLowerCase();
  const rows = await getSheetRows(COMPANIES_TAB, COMPANY_HEADERS.length);
  for (const row of rows) {
    if ((row[1] ?? "").trim().toLowerCase() === normalized) {
      return rowToCompany(row);
    }
  }
  return null;
}

export async function findCompanyById(
  companyId: string
): Promise<CompanyProfile | null> {
  await ensureSheetHeaders(COMPANIES_TAB, COMPANY_HEADERS);
  const rows = await getSheetRows(COMPANIES_TAB, COMPANY_HEADERS.length);
  for (const row of rows) {
    if ((row[0] ?? "").trim() === companyId) {
      return rowToCompany(row);
    }
  }
  return null;
}

export async function createCompanyRecord(input: {
  email: string;
  companyName: string;
  authProvider: "credentials" | "google" | "both";
  passwordHash?: string;
  logoUrl?: string;
}): Promise<CompanyProfile> {
  await ensureSheetHeaders(COMPANIES_TAB, COMPANY_HEADERS);
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await findCompanyByEmail(normalizedEmail);
  if (existing) {
    throw new Error("A company account with this email already exists.");
  }

  const now = new Date().toISOString();
  const company: CompanyProfile = {
    companyId: `comp_${crypto.randomUUID()}`,
    email: normalizedEmail,
    authProvider: input.authProvider,
    passwordHash: input.passwordHash,
    companyName: input.companyName.trim(),
    logoUrl: input.logoUrl ?? "",
    businessCategory: "",
    tagline: "",
    address: "",
    phone: "",
    whatsapp: "",
    contactEmail: normalizedEmail,
    website: "",
    gstNumber: "",
    signatureUrl: "",
    defaultCurrency: "INR",
    defaultTerms:
      "1. Prices quoted are valid until the validity date.\n2. 50% advance payment upon order confirmation.\n3. Goods/services will be delivered as per agreed schedule.",
    defaultTemplateId: "classic-order-form",
    createdAt: now,
    updatedAt: now,
  };

  await appendSheetRow(COMPANIES_TAB, companyToRow(company));
  return company;
}

export async function updateCompanyRecord(
  companyId: string,
  updates: Partial<Omit<CompanyProfile, "companyId" | "email" | "createdAt">>
): Promise<CompanyProfile> {
  await ensureSheetHeaders(COMPANIES_TAB, COMPANY_HEADERS);
  const rows = await getSheetRows(COMPANIES_TAB, COMPANY_HEADERS.length);

  let targetRowIndex = -1;
  let existing: CompanyProfile | null = null;

  for (let i = 0; i < rows.length; i++) {
    if ((rows[i][0] ?? "").trim() === companyId) {
      targetRowIndex = i + 2; // Row 1 is headers
      existing = rowToCompany(rows[i]);
      break;
    }
  }

  if (!existing || targetRowIndex === -1) {
    throw new Error("Company account not found.");
  }

  const updated: CompanyProfile = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await updateSheetRow(COMPANIES_TAB, targetRowIndex, companyToRow(updated));
  return updated;
}
