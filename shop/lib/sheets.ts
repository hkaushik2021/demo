import { cacheLife } from "next/cache";
import { parseCsvToObjects } from "./csv";
import type { Product, Settings } from "./types";

const SHOP_TIME_ZONE = "Asia/Kolkata";

export type SheetResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function fetchCsvRows(
  url: string | undefined,
  label: string
): Promise<SheetResult<Record<string, string>[]>> {
  if (!url) {
    return { ok: false, error: `${label} CSV URL is not configured.` };
  }

  try {
    const res = await fetch(url);
    if (!res.ok) {
      return {
        ok: false,
        error: `Could not load ${label} right now (status ${res.status}). Please try again shortly.`,
      };
    }
    const text = await res.text();
    return { ok: true, data: parseCsvToObjects(text) };
  } catch {
    return {
      ok: false,
      error: `Could not load ${label} right now. Please check your connection and try again.`,
    };
  }
}

// "Today" in the shop's own timezone, as a UTC-midnight Date, so date
// comparisons stay correct no matter which timezone the server runs in.
function todayDateOnly(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHOP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return new Date(Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day)));
}

function toDateOnly(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  // Accepts "yyyy-mm-dd" and a plain datetime string from Sheets.
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const [, y, m, d] = match;
  return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
}

function daysBetween(from: Date, to: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

function parsePrice(raw: string): number {
  const cleaned = raw.replace(/[",]/g, "").trim();
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : 0;
}

function isYes(raw: string | undefined): boolean {
  return (raw ?? "").trim().toLowerCase() === "yes";
}

function isActive(raw: string | undefined): boolean {
  // Rule: "Skip rows where active = no" — anything else (yes, blank) stays visible.
  return (raw ?? "").trim().toLowerCase() !== "no";
}

const DEFAULT_SETTINGS: Settings = {
  shopName: "Yashodanandan Poshak Bhandar",
  address: "E/12-A, Durgapuri Chowk, Delhi - 110032",
  gstin: "99999999999",
  whatsappNumber: "919584440424",
  bannerText: "",
  prepaidDiscountPercent: 0,
  newTagDays: 2,
  itemsPerPage: 12,
};

function buildSettings(rows: Record<string, string>[]): Settings {
  const map: Record<string, string> = {};
  for (const row of rows) {
    if (!row.setting) continue;
    map[row.setting.trim()] = (row.value ?? "").trim();
  }

  return {
    shopName: map.shop_name || DEFAULT_SETTINGS.shopName,
    address: map.address || DEFAULT_SETTINGS.address,
    gstin: map.gstin || DEFAULT_SETTINGS.gstin,
    whatsappNumber: map.whatsapp_number || DEFAULT_SETTINGS.whatsappNumber,
    bannerText: map.banner_text || DEFAULT_SETTINGS.bannerText,
    prepaidDiscountPercent:
      Number(map.prepaid_discount_percent) || DEFAULT_SETTINGS.prepaidDiscountPercent,
    newTagDays: Number(map.new_tag_days) || DEFAULT_SETTINGS.newTagDays,
    itemsPerPage: Number(map.items_per_page) || DEFAULT_SETTINGS.itemsPerPage,
  };
}

function buildProducts(
  rows: Record<string, string>[],
  today: Date,
  newTagDays: number
): Product[] {
  return rows
    .filter((row) => row.id && row.id.trim() !== "")
    .filter((row) => isActive(row.active))
    .map((row) => {
      const discountPercentRaw = (row.discount_percent ?? "").trim();
      const discountStart = toDateOnly(row.discount_start ?? "");
      const discountEnd = toDateOnly(row.discount_end ?? "");
      const hasDiscount =
        discountPercentRaw !== "" &&
        discountStart !== null &&
        discountEnd !== null &&
        today.getTime() >= discountStart.getTime() &&
        today.getTime() <= discountEnd.getTime();

      const discountPercent = hasDiscount ? Number(discountPercentRaw) : null;
      const price = parsePrice(row.price ?? "0");
      const salePrice =
        discountPercent !== null
          ? Math.round(price * (1 - discountPercent / 100))
          : null;

      const sizes = (row.sizes ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const dateAdded = row.date_added?.trim() ? row.date_added.trim() : null;
      const added = dateAdded ? toDateOnly(dateAdded) : null;
      const isNew = added !== null && (() => {
        const diff = daysBetween(added, today);
        return diff >= 0 && diff <= newTagDays;
      })();

      return {
        id: row.id.trim(),
        name: row.name ?? "",
        price,
        sizes,
        description: row.description ?? "",
        image1: row.image1 ?? "",
        image2: row.image2?.trim() ? row.image2.trim() : null,
        image3: row.image3?.trim() ? row.image3.trim() : null,
        dateAdded,
        soldOut: isYes(row.sold_out),
        isNew,
        discountPercent,
        salePrice,
      };
    });
}

export type ShopData = {
  products: Product[];
  settings: Settings;
};

// Fetches and caches the Settings sheet for 5 minutes. Kept separate from
// products so pages can show the header/hero instantly while the product
// grid streams in behind its own Suspense boundary.
export async function getSettingsCached(): Promise<SheetResult<Settings>> {
  "use cache";
  cacheLife({ revalidate: 300 });

  const rows = await fetchCsvRows(process.env.SETTINGS_CSV_URL, "the shop settings");
  if (!rows.ok) return rows;
  return { ok: true, data: buildSettings(rows.data) };
}

// Fetches and caches the Products sheet for 5 minutes. Needs new_tag_days
// (from Settings) to compute each product's "New" flag.
export async function getProductsCached(newTagDays: number): Promise<SheetResult<Product[]>> {
  "use cache";
  cacheLife({ revalidate: 300 });

  const rows = await fetchCsvRows(process.env.PRODUCTS_CSV_URL, "the product list");
  if (!rows.ok) return rows;
  const today = todayDateOnly();
  return { ok: true, data: buildProducts(rows.data, today, newTagDays) };
}

// Convenience wrapper for pages (cart, test) that need both at once and
// don't benefit from streaming them separately.
export async function getShopData(): Promise<SheetResult<ShopData>> {
  const settingsResult = await getSettingsCached();
  if (!settingsResult.ok) return settingsResult;

  const productsResult = await getProductsCached(settingsResult.data.newTagDays);
  if (!productsResult.ok) return productsResult;

  return { ok: true, data: { products: productsResult.data, settings: settingsResult.data } };
}
