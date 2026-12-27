import { useCallback, useSyncExternalStore } from "react";
import { storeClient } from "@/lib/store-client";

export const CURRENCY_KEY = "currency_json";
export type CurrencySettings = { currency: "USD" | "SYP"; rate: number };
export const DEFAULT_CURRENCY: CurrencySettings = { currency: "USD", rate: 15_000 };

export function parseCurrency(raw: unknown): CurrencySettings {
  if (typeof raw === "string") {
    try { return parseCurrency(JSON.parse(raw)); } catch { return DEFAULT_CURRENCY; }
  }
  if (!raw || typeof raw !== "object") return DEFAULT_CURRENCY;
  const s = raw as Record<string, unknown>;
  const rate = s["rate"];
  if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) return DEFAULT_CURRENCY;
  return { currency: s["currency"] === "SYP" ? "SYP" : "USD", rate };
}

/** Display only: never use converted amounts in cart arithmetic or order writes. */
export function formatMoney(usd: number, settings: CurrencySettings | null = current): string {
  if (!settings) return "—";
  if (settings.currency === "SYP") {
    return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(usd * settings.rate)} SYP`;
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(usd);
}

/** Legacy history and cart notices retain dollar amounts; convert only while rendering. */
export function formatMoneyText(text: string, settings: CurrencySettings | null): string {
  return text.replace(/\$(\d[\d,]*(?:\.\d+)?)/g, (_match, amount: string) => formatMoney(Number(amount.replace(/,/g, "")), settings));
}

let current: CurrencySettings | null = null;
const listeners = new Set<() => void>();
export function applyCurrencyValue(raw: unknown) {
  const next = parseCurrency(raw);
  if (current?.currency === next.currency && current.rate === next.rate) return;
  current = next;
  listeners.forEach((fn) => fn());
}
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export function useCurrencySettings() {
  return useSyncExternalStore(subscribe, () => current, () => null);
}
export function useMoney() {
  const settings = useCurrencySettings();
  return useCallback((usd: number) => formatMoney(usd, settings), [settings]);
}
export function useMoneyText() {
  const settings = useCurrencySettings();
  return useCallback((text: string) => formatMoneyText(text, settings), [settings]);
}

export async function loadCurrencySettings(): Promise<CurrencySettings> {
  const { data, error } = await storeClient.from("store_settings").select("value").eq("key", CURRENCY_KEY).maybeSingle();
  if (error) throw new Error("Couldn't load currency settings. Please retry before saving.");
  return parseCurrency(data?.value);
}
export async function saveCurrencySettings(settings: CurrencySettings): Promise<string | null> {
  if (!Number.isFinite(settings.rate) || settings.rate <= 0) return "Enter a rate greater than zero.";
  const { error } = await storeClient.from("store_settings").upsert({ key: CURRENCY_KEY, value: JSON.stringify(settings), updated_at: new Date().toISOString() });
  if (error) return error.message;
  applyCurrencyValue(settings);
  return null;
}