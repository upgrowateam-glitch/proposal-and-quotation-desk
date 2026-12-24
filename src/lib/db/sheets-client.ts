import {
  sheets as createSheetsClient,
  auth as sheetsAuth,
  type sheets_v4,
} from "@googleapis/sheets";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

function getEnvConfig() {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKeyRaw = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKeyRaw) {
    throw new Error(
      "Google Sheets environment variables are missing. Please set GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY."
    );
  }

  const privateKey = privateKeyRaw
    .replace(/^"|"$/g, "")
    .replace(/\\n/g, "\n");

  return { spreadsheetId, clientEmail, privateKey };
}

let cachedSheets: sheets_v4.Sheets | null = null;

export function getSheetsClient(): {
  sheets: sheets_v4.Sheets;
  spreadsheetId: string;
} {
  const { spreadsheetId, clientEmail, privateKey } = getEnvConfig();

  if (!cachedSheets) {
    const auth = new sheetsAuth.GoogleAuth({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey,
      },
      scopes: SCOPES,
    });
    cachedSheets = createSheetsClient({ version: "v4", auth });
  }

  return { sheets: cachedSheets, spreadsheetId };
}

export async function ensureSheetHeaders(
  tabName: string,
  headers: readonly string[]
): Promise<void> {
  const { sheets, spreadsheetId } = getSheetsClient();
  const range = `${tabName}!A1:${columnLetter(headers.length)}1`;
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const firstRow = res.data.values?.[0];
  if (!firstRow || firstRow.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: "RAW",
      requestBody: {
        values: [Array.from(headers)],
      },
    });
  }
}

export function columnLetter(colIndex1Based: number): string {
  let temp = colIndex1Based;
  let letter = "";
  while (temp > 0) {
    const rem = (temp - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    temp = Math.floor((temp - 1) / 26);
  }
  return letter;
}

export async function getSheetRows(
  tabName: string,
  columnCount: number
): Promise<string[][]> {
  const { sheets, spreadsheetId } = getSheetsClient();
  const range = `${tabName}!A2:${columnLetter(columnCount)}`;
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });
  return (res.data.values as string[][] | undefined) ?? [];
}

export async function appendSheetRow(
  tabName: string,
  row: (string | number)[]
): Promise<void> {
  const { sheets, spreadsheetId } = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tabName}!A1`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [row.map((v) => String(v ?? ""))],
    },
  });
}

export async function appendSheetRows(
  tabName: string,
  rows: (string | number)[][]
): Promise<void> {
  if (rows.length === 0) return;
  const { sheets, spreadsheetId } = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tabName}!A1`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: rows.map((row) => row.map((v) => String(v ?? ""))),
    },
  });
}

export async function updateSheetRow(
  tabName: string,
  rowNumber1Based: number,
  row: (string | number)[]
): Promise<void> {
  const { sheets, spreadsheetId } = getSheetsClient();
  const endCol = columnLetter(row.length);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${tabName}!A${rowNumber1Based}:${endCol}${rowNumber1Based}`,
    valueInputOption: "RAW",
    requestBody: {
      values: [row.map((v) => String(v ?? ""))],
    },
  });
}

export async function deleteSheetRowsByIndices(
  tabName: string,
  rowNumbers1Based: number[]
): Promise<void> {
  if (rowNumbers1Based.length === 0) return;
  const { sheets, spreadsheetId } = getSheetsClient();

  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets(properties(sheetId,title))",
  });
  const sheet = meta.data.sheets?.find((s) => s.properties?.title === tabName);
  const sheetId = sheet?.properties?.sheetId;
  if (sheetId === undefined || sheetId === null) {
    throw new Error(`Worksheet tab "${tabName}" not found.`);
  }

  // Delete from bottom to top so earlier row indices don't shift
  const sortedDesc = [...new Set(rowNumbers1Based)].sort((a, b) => b - a);
  const requests: sheets_v4.Schema$Request[] = sortedDesc.map((rowNum) => ({
    deleteDimension: {
      range: {
        sheetId,
        dimension: "ROWS",
        startIndex: rowNum - 1,
        endIndex: rowNum,
      },
    },
  }));

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: { requests },
  });
}
