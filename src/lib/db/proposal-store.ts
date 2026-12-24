import type {
  CompanySnapshot,
  Proposal,
  ProposalItem,
  ProposalStatus,
  TemplateId,
} from "@/types/proposal";
import {
  appendSheetRow,
  appendSheetRows,
  deleteSheetRowsByIndices,
  ensureSheetHeaders,
  getSheetRows,
  updateSheetRow,
} from "@/lib/db/sheets-client";

const PROPOSALS_TAB = "Proposals";
const ITEMS_TAB = "ProposalItems";

export const PROPOSAL_HEADERS = [
  "proposalId",
  "companyId",
  "companyEmail",
  "templateId",
  "referenceNumber",
  "title",
  "proposalDate",
  "validityDate",
  "status",
  "currency",
  "customerName",
  "customerPhone",
  "customerWhatsapp",
  "customerEmail",
  "customerAddress",
  "proposalDescription",
  "scopeOfWork",
  "notes",
  "termsAndConditions",
  "paymentInfo",
  "deliveryInfo",
  "subtotal",
  "discountType",
  "discountValue",
  "discountAmount",
  "taxRate",
  "taxAmount",
  "labourCharges",
  "additionalCharges",
  "grandTotal",
  "companySnapshotJson",
  "createdAt",
  "updatedAt",
] as const;

export const PROPOSAL_ITEM_HEADERS = [
  "itemId",
  "proposalId",
  "companyId",
  "sortOrder",
  "name",
  "description",
  "workDetails",
  "areaSqFt",
  "quantity",
  "unit",
  "rate",
  "discount",
  "amount",
] as const;

function safeNumber(val: string | undefined, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function safeSnapshot(jsonStr: string | undefined): CompanySnapshot {
  try {
    if (jsonStr) {
      return JSON.parse(jsonStr) as CompanySnapshot;
    }
  } catch {
    // ignore malformed JSON
  }
  return {
    companyName: "",
    logoUrl: "",
    businessCategory: "",
    tagline: "",
    address: "",
    phone: "",
    whatsapp: "",
    contactEmail: "",
    website: "",
    gstNumber: "",
    signatureUrl: "",
  };
}

function rowToProposal(row: string[], items: ProposalItem[]): Proposal {
  return {
    proposalId: row[0] ?? "",
    companyId: row[1] ?? "",
    companyEmail: (row[2] ?? "").toLowerCase(),
    templateId: (row[3] as TemplateId) || "classic-order-form",
    referenceNumber: row[4] ?? "",
    title: row[5] ?? "Quotation",
    proposalDate: row[6] ?? "",
    validityDate: row[7] ?? "",
    status: (row[8] as ProposalStatus) || "draft",
    currency: row[9] || "INR",
    customerName: row[10] ?? "",
    customerPhone: row[11] ?? "",
    customerWhatsapp: row[12] ?? "",
    customerEmail: row[13] ?? "",
    customerAddress: row[14] ?? "",
    proposalDescription: row[15] ?? "",
    scopeOfWork: row[16] ?? "",
    notes: row[17] ?? "",
    termsAndConditions: row[18] ?? "",
    paymentInfo: row[19] ?? "",
    deliveryInfo: row[20] ?? "",
    subtotal: safeNumber(row[21]),
    discountType: row[22] === "percent" ? "percent" : "flat",
    discountValue: safeNumber(row[23]),
    discountAmount: safeNumber(row[24]),
    taxRate: safeNumber(row[25]),
    taxAmount: safeNumber(row[26]),
    labourCharges: safeNumber(row[27]),
    additionalCharges: safeNumber(row[28]),
    grandTotal: safeNumber(row[29]),
    companySnapshot: safeSnapshot(row[30]),
    createdAt: row[31] ?? "",
    updatedAt: row[32] ?? "",
    items: items.sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

function proposalToRow(p: Proposal): (string | number)[] {
  return [
    p.proposalId,
    p.companyId,
    p.companyEmail.toLowerCase(),
    p.templateId,
    p.referenceNumber,
    p.title,
    p.proposalDate,
    p.validityDate,
    p.status,
    p.currency,
    p.customerName,
    p.customerPhone,
    p.customerWhatsapp,
    p.customerEmail,
    p.customerAddress,
    p.proposalDescription,
    p.scopeOfWork,
    p.notes,
    p.termsAndConditions,
    p.paymentInfo,
    p.deliveryInfo,
    p.subtotal,
    p.discountType,
    p.discountValue,
    p.discountAmount,
    p.taxRate,
    p.taxAmount,
    p.labourCharges,
    p.additionalCharges,
    p.grandTotal,
    JSON.stringify(p.companySnapshot),
    p.createdAt,
    p.updatedAt,
  ];
}

function rowToItem(row: string[]): ProposalItem {
  return {
    itemId: row[0] ?? "",
    proposalId: row[1] ?? "",
    sortOrder: safeNumber(row[3], 0),
    name: row[4] ?? "",
    description: row[5] ?? "",
    workDetails: row[6] ?? "",
    areaSqFt: safeNumber(row[7], 0),
    quantity: safeNumber(row[8], 1),
    unit: row[9] || "Nos",
    rate: safeNumber(row[10], 0),
    discount: safeNumber(row[11], 0),
    amount: safeNumber(row[12], 0),
  };
}

function itemToRow(
  item: ProposalItem,
  proposalId: string,
  companyId: string
): (string | number)[] {
  return [
    item.itemId,
    proposalId,
    companyId,
    item.sortOrder,
    item.name,
    item.description,
    item.workDetails ?? "",
    item.areaSqFt,
    item.quantity,
    item.unit,
    item.rate,
    item.discount,
    item.amount,
  ];
}

export function calculateProposalTotals(input: {
  items: ProposalItem[];
  discountType: "flat" | "percent";
  discountValue: number;
  taxRate: number;
  labourCharges: number;
  additionalCharges: number;
}) {
  const normalizedItems = input.items.map((item, idx) => {
    const qty = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0;
    const rate = Number.isFinite(item.rate) ? Math.max(0, item.rate) : 0;
    const lineDiscount = Number.isFinite(item.discount)
      ? Math.max(0, item.discount)
      : 0;
    const computedAmount =
      item.amount > 0 && qty === 0
        ? item.amount
        : Math.max(0, qty * rate - lineDiscount);

    return {
      ...item,
      sortOrder: idx,
      amount: Number(computedAmount.toFixed(2)),
    };
  });

  const subtotal = Number(
    normalizedItems.reduce((sum, i) => sum + i.amount, 0).toFixed(2)
  );
  const discountAmount =
    input.discountType === "percent"
      ? Number(((subtotal * Math.max(0, input.discountValue)) / 100).toFixed(2))
      : Number(Math.max(0, input.discountValue).toFixed(2));

  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = Number(
    ((taxableBase * Math.max(0, input.taxRate)) / 100).toFixed(2)
  );
  const labour = Number(Math.max(0, input.labourCharges).toFixed(2));
  const additional = Number(Math.max(0, input.additionalCharges).toFixed(2));

  const grandTotal = Number(
    Math.max(0, taxableBase + taxAmount + labour + additional).toFixed(2)
  );

  return {
    items: normalizedItems,
    subtotal,
    discountAmount,
    taxAmount,
    grandTotal,
  };
}

export async function listProposalsForCompany(
  companyId: string
): Promise<Proposal[]> {
  await Promise.all([
    ensureSheetHeaders(PROPOSALS_TAB, PROPOSAL_HEADERS),
    ensureSheetHeaders(ITEMS_TAB, PROPOSAL_ITEM_HEADERS),
  ]);

  const [proposalRows, itemRows] = await Promise.all([
    getSheetRows(PROPOSALS_TAB, PROPOSAL_HEADERS.length),
    getSheetRows(ITEMS_TAB, PROPOSAL_ITEM_HEADERS.length),
  ]);

  const itemsByProposal = new Map<string, ProposalItem[]>();
  for (const row of itemRows) {
    if ((row[2] ?? "").trim() !== companyId) continue; // Strict company isolation
    const proposalId = row[1] ?? "";
    if (!itemsByProposal.has(proposalId)) {
      itemsByProposal.set(proposalId, []);
    }
    itemsByProposal.get(proposalId)!.push(rowToItem(row));
  }

  const proposals: Proposal[] = [];
  for (const row of proposalRows) {
    if ((row[1] ?? "").trim() !== companyId) continue; // Strict company isolation
    const proposalId = row[0] ?? "";
    proposals.push(rowToProposal(row, itemsByProposal.get(proposalId) ?? []));
  }

  return proposals.sort((a, b) =>
    (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt)
  );
}

export async function getProposalForCompany(
  proposalId: string,
  companyId: string
): Promise<Proposal | null> {
  const all = await listProposalsForCompany(companyId);
  return all.find((p) => p.proposalId === proposalId) ?? null;
}

export async function createProposalForCompany(input: {
  companyId: string;
  companyEmail: string;
  companySnapshot: CompanySnapshot;
  data: Omit<
    Proposal,
    | "proposalId"
    | "companyId"
    | "companyEmail"
    | "companySnapshot"
    | "subtotal"
    | "discountAmount"
    | "taxAmount"
    | "grandTotal"
    | "createdAt"
    | "updatedAt"
  >;
}): Promise<Proposal> {
  await Promise.all([
    ensureSheetHeaders(PROPOSALS_TAB, PROPOSAL_HEADERS),
    ensureSheetHeaders(ITEMS_TAB, PROPOSAL_ITEM_HEADERS),
  ]);

  const proposalId = `prop_${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  const itemsWithIds: ProposalItem[] = input.data.items.map((item, index) => ({
    ...item,
    itemId: item.itemId || `item_${crypto.randomUUID()}`,
    proposalId,
    sortOrder: index,
  }));

  const totals = calculateProposalTotals({
    items: itemsWithIds,
    discountType: input.data.discountType,
    discountValue: input.data.discountValue,
    taxRate: input.data.taxRate,
    labourCharges: input.data.labourCharges,
    additionalCharges: input.data.additionalCharges,
  });

  const proposal: Proposal = {
    ...input.data,
    proposalId,
    companyId: input.companyId,
    companyEmail: input.companyEmail.toLowerCase(),
    companySnapshot: input.companySnapshot,
    items: totals.items,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    taxAmount: totals.taxAmount,
    grandTotal: totals.grandTotal,
    createdAt: now,
    updatedAt: now,
  };

  await appendSheetRow(PROPOSALS_TAB, proposalToRow(proposal));
  await appendSheetRows(
    ITEMS_TAB,
    proposal.items.map((it) => itemToRow(it, proposalId, input.companyId))
  );

  return proposal;
}

export async function updateProposalForCompany(input: {
  proposalId: string;
  companyId: string;
  data: Partial<
    Omit<
      Proposal,
      | "proposalId"
      | "companyId"
      | "companyEmail"
      | "subtotal"
      | "discountAmount"
      | "taxAmount"
      | "grandTotal"
      | "createdAt"
      | "updatedAt"
    >
  >;
}): Promise<Proposal> {
  await Promise.all([
    ensureSheetHeaders(PROPOSALS_TAB, PROPOSAL_HEADERS),
    ensureSheetHeaders(ITEMS_TAB, PROPOSAL_ITEM_HEADERS),
  ]);

  const [proposalRows, itemRows] = await Promise.all([
    getSheetRows(PROPOSALS_TAB, PROPOSAL_HEADERS.length),
    getSheetRows(ITEMS_TAB, PROPOSAL_ITEM_HEADERS.length),
  ]);

  let targetRowIndex = -1;
  let existingRow: string[] | null = null;

  for (let i = 0; i < proposalRows.length; i++) {
    if (
      (proposalRows[i][0] ?? "").trim() === input.proposalId &&
      (proposalRows[i][1] ?? "").trim() === input.companyId
    ) {
      targetRowIndex = i + 2;
      existingRow = proposalRows[i];
      break;
    }
  }

  if (!existingRow || targetRowIndex === -1) {
    throw new Error("Proposal not found or access denied.");
  }

  const existingItems = itemRows
    .filter(
      (r) =>
        (r[1] ?? "").trim() === input.proposalId &&
        (r[2] ?? "").trim() === input.companyId
    )
    .map(rowToItem);

  const existing = rowToProposal(existingRow, existingItems);
  const nextItems = (input.data.items ?? existing.items).map((it, idx) => ({
    ...it,
    itemId: it.itemId || `item_${crypto.randomUUID()}`,
    proposalId: existing.proposalId,
    sortOrder: idx,
  }));

  const discountType = input.data.discountType ?? existing.discountType;
  const discountValue = input.data.discountValue ?? existing.discountValue;
  const taxRate = input.data.taxRate ?? existing.taxRate;
  const labourCharges = input.data.labourCharges ?? existing.labourCharges;
  const additionalCharges =
    input.data.additionalCharges ?? existing.additionalCharges;

  const totals = calculateProposalTotals({
    items: nextItems,
    discountType,
    discountValue,
    taxRate,
    labourCharges,
    additionalCharges,
  });

  const updated: Proposal = {
    ...existing,
    ...input.data,
    items: totals.items,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    taxAmount: totals.taxAmount,
    grandTotal: totals.grandTotal,
    updatedAt: new Date().toISOString(),
  };

  await updateSheetRow(PROPOSALS_TAB, targetRowIndex, proposalToRow(updated));

  if (input.data.items) {
    const oldItemRowIndices: number[] = [];
    for (let i = 0; i < itemRows.length; i++) {
      if (
        (itemRows[i][1] ?? "").trim() === input.proposalId &&
        (itemRows[i][2] ?? "").trim() === input.companyId
      ) {
        oldItemRowIndices.push(i + 2);
      }
    }
    await deleteSheetRowsByIndices(ITEMS_TAB, oldItemRowIndices);
    await appendSheetRows(
      ITEMS_TAB,
      updated.items.map((it) =>
        itemToRow(it, updated.proposalId, input.companyId)
      )
    );
  }

  return updated;
}

export async function deleteProposalForCompany(
  proposalId: string,
  companyId: string
): Promise<void> {
  const [proposalRows, itemRows] = await Promise.all([
    getSheetRows(PROPOSALS_TAB, PROPOSAL_HEADERS.length),
    getSheetRows(ITEMS_TAB, PROPOSAL_ITEM_HEADERS.length),
  ]);

  const proposalRowIndices: number[] = [];
  for (let i = 0; i < proposalRows.length; i++) {
    if (
      (proposalRows[i][0] ?? "").trim() === proposalId &&
      (proposalRows[i][1] ?? "").trim() === companyId
    ) {
      proposalRowIndices.push(i + 2);
    }
  }

  if (proposalRowIndices.length === 0) {
    throw new Error("Proposal not found or access denied.");
  }

  const itemRowIndices: number[] = [];
  for (let i = 0; i < itemRows.length; i++) {
    if (
      (itemRows[i][1] ?? "").trim() === proposalId &&
      (itemRows[i][2] ?? "").trim() === companyId
    ) {
      itemRowIndices.push(i + 2);
    }
  }

  await deleteSheetRowsByIndices(ITEMS_TAB, itemRowIndices);
  await deleteSheetRowsByIndices(PROPOSALS_TAB, proposalRowIndices);
}
