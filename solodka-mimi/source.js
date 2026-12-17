"use strict";

/* ---------- Where the catalogue comes from ----------
   The page only calls loadCatalog() and gets a list of plain rows back.
   To switch to a Google Sheet: File > Share > Publish to web > CSV,
   then put that link into CATALOG_URL. Nothing else has to change.

   Columns (first row of the sheet), one row per size:
   категорія | назва | розмір | ціна | мін. кількість | фото | примітка
   - категорія: one or several, separated by commas
   - ціна: empty means "ціна уточнюється"
   - фото: file name from img/ or a full https link; empty means the photo of another size is shown
   - примітка: optional */

const CATALOG_URL = "catalog.json";

function parseCsv(text) {
  const rows = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], row = rows[rows.length - 1];
    if (quoted) {
      if (ch !== '"') row[row.length - 1] += ch;
      else if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") row.push("");
    else if (ch === "\n") rows.push([""]);
    else if (ch !== "\r") row[row.length - 1] += ch;
  }
  const head = rows.shift().map((h) => h.replace(/^﻿/, "").trim().toLowerCase());
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

const toNumber = (v) => Number(String(v ?? "").replace(/[^\d.,]/g, "").replace(",", ".")) || 0;
const toText = (v) => String(v ?? "").trim();

async function loadCatalog(url = CATALOG_URL) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error("Catalogue " + res.status);
  const text = await res.text();
  const rows = /^\s*\[/.test(text) ? JSON.parse(text) : parseCsv(text);
  return rows.filter((r) => toText(r["назва"])).map((r) => ({
    categories: toText(r["категорія"]).split(",").map((c) => c.trim()).filter(Boolean),
    name: toText(r["назва"]),
    size: toText(r["розмір"]),
    price: toNumber(r["ціна"]) || null,
    min: Math.max(1, Math.round(toNumber(r["мін. кількість"]))),
    photo: toText(r["фото"]),
    note: toText(r["примітка"]),
  }));
}
