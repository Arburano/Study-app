/**
 * Обгортка над SpreadsheetApp / LockService / PropertiesService.
 * Скрипт прив'язаний до таблиці (Extensions → Apps Script). Script property: API_KEY.
 */
import { handleSync, markEdited, type ServerState, type SheetTable, toCell } from "./core";

const SEQ_PROP = "server_seq";
const META_PREFIX = "_"; // аркуші з `_` на початку — не таблиці (напр. _readme)

function spreadsheet(): GoogleAppsScript.Spreadsheet.Spreadsheet {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function readSheet(sheet: GoogleAppsScript.Spreadsheet.Sheet): SheetTable {
  const values = sheet.getDataRange().getDisplayValues();
  const headers = (values[0] ?? []).map(String);
  while (headers.length > 0 && headers[headers.length - 1] === "") headers.pop();
  if (!headers[0]) return { headers: ["id", "server_seq"], rows: [] };
  const rows = values
    .slice(1)
    .filter((r) => r.some((v) => v !== ""))
    .map((r) => headers.map((_, i) => toCell(r[i] ?? "")));
  return { headers, rows };
}

function loadState(ss: GoogleAppsScript.Spreadsheet.Spreadsheet): ServerState {
  const tables = new Map<string, SheetTable>();
  for (const sheet of ss.getSheets()) {
    const name = sheet.getName();
    if (name.startsWith(META_PREFIX)) continue;
    tables.set(name, readSheet(sheet));
  }
  const seq = Number(PropertiesService.getScriptProperties().getProperty(SEQ_PROP) ?? "0");
  return { seq, tables };
}

function writeTable(ss: GoogleAppsScript.Spreadsheet.Spreadsheet, name: string, t: SheetTable) {
  const sheet = ss.getSheetByName(name) ?? ss.insertSheet(name);
  const width = t.headers.length;
  const data = [t.headers, ...t.rows.map((r) => t.headers.map((_, i) => r[i] ?? ""))];
  if (sheet.getMaxColumns() < width)
    sheet.insertColumnsAfter(sheet.getMaxColumns(), width - sheet.getMaxColumns());
  const range = sheet.getRange(1, 1, data.length, width);
  range.setNumberFormat("@"); // текст: без автоперетворення на числа/дати
  range.setValues(data);
  sheet.setFrozenRows(1);
}

function saveState(ss: GoogleAppsScript.Spreadsheet.Spreadsheet, state: ServerState) {
  for (const [name, t] of state.tables) if (t.dirty) writeTable(ss, name, t);
  PropertiesService.getScriptProperties().setProperty(SEQ_PROP, String(state.seq));
}

function json(value: unknown): GoogleAppsScript.Content.TextOutput {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

export function doPost(e: GoogleAppsScript.Events.DoPost): GoogleAppsScript.Content.TextOutput {
  const apiKey = PropertiesService.getScriptProperties().getProperty("API_KEY") ?? "";
  if (!apiKey) return json({ ok: false, error: "server", message: "API_KEY is not configured" });
  let body: unknown;
  try {
    body = JSON.parse(e.postData?.contents ?? "");
  } catch {
    return json({ ok: false, error: "bad_request", message: "Invalid JSON" });
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20_000)) return json({ ok: false, error: "busy" });
  try {
    const ss = spreadsheet();
    const state = loadState(ss);
    const res = handleSync(state, body, apiKey);
    if (res.ok) saveState(ss, state);
    return json(res);
  } catch (err) {
    // Без тіла запиту і ключа в повідомленні.
    return json({ ok: false, error: "server", message: err instanceof Error ? err.name : "Error" });
  } finally {
    lock.releaseLock();
  }
}

export function doGet(): GoogleAppsScript.Content.TextOutput {
  return json({ ok: true, service: "study-sync", v: 1 });
}

/** Installable trigger «On edit»: ручна правка в аркуші стає новою версією рядка. */
export function onSheetEdit(e: GoogleAppsScript.Events.SheetsOnEdit): void {
  const sheet = e.range.getSheet();
  const name = sheet.getName();
  if (name.startsWith(META_PREFIX)) return;
  const first = Math.max(e.range.getRow(), 2);
  const last = e.range.getLastRow();
  if (last < first) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20_000)) return;
  try {
    const ss = sheet.getParent();
    const state = loadState(ss);
    const table = state.tables.get(name);
    if (!table) return;
    const idxs: number[] = [];
    for (let r = first; r <= last; r++) idxs.push(r - 2);
    markEdited(state, table, idxs, Date.now());
    saveState(ss, state);
  } finally {
    lock.releaseLock();
  }
}
