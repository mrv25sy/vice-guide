import { afterEach, describe, expect, it, vi } from "vitest";
import { applyCurrencyValue, DEFAULT_CURRENCY, formatMoney, formatMoneyText, loadCurrencySettings, parseCurrency, saveCurrencySettings } from "@/lib/currency";
import { applyCoupon } from "@/lib/coupons";

const mocks = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn() }));
vi.mock("@/lib/store-client", () => ({ storeClient: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.read }) }), upsert: mocks.write }) } }));
afterEach(() => { vi.clearAllMocks(); applyCurrencyValue(DEFAULT_CURRENCY); });
const syp = { currency: "SYP" as const, rate: 15_000 };
describe("storefront currency", () => {
  it("shows the owner's $19 hoodie example as 285,000 SYP", () => expect(formatMoney(19, syp)).toBe("285,000 SYP"));
  it("supports changing the manual rate", () => expect(formatMoney(19, { ...syp, rate: 20_000 })).toBe("380,000 SYP"));
  it("switches back to dollars without altering the original price", () => {
    expect(formatMoney(19, syp)).toBe("285,000 SYP");
    expect(formatMoney(19, { ...syp, currency: "USD" })).toBe("$19");
  });
  it("keeps fixed coupon discounts and cart math in USD while converting their display", () => {
    applyCurrencyValue(syp);
    const discount = applyCoupon({ code: "SAVE", type: "fixed", value: 2, active: true }, { now: new Date(), lines: [{ category: "hoodie", qty: 1, total: 19 }], customerId: null, usedCodes: [] }).discount ?? 0;
    expect(discount).toBe(2);
    expect(formatMoney(discount, syp)).toBe("30,000 SYP");
    expect(formatMoney(19 - discount, syp)).toBe("255,000 SYP");
  });
  it("keeps percentage discount calculations independent of display currency", () => {
    applyCurrencyValue(syp);
    expect(applyCoupon({ code: "TEN", type: "percent", value: 10, active: true }, { now: new Date(), lines: [{ category: "hoodie", qty: 1, total: 100 }], customerId: null, usedCodes: [] }).discount).toBe(10);
  });
  it("does not flash speculative dollar prices before settings load", () => expect(formatMoney(19, null)).toBe("—"));
  it("converts dollar history/notices only while rendering", () => {
    const original = "COUPON SAVE −$2";
    expect(formatMoneyText(original, syp)).toBe("COUPON SAVE −30,000 SYP");
    expect(formatMoneyText(original, DEFAULT_CURRENCY)).toBe(original);
  });
  it("shows coupon minimum spend in the selected currency", () => {
    applyCurrencyValue(syp);
    expect(applyCoupon({ code: "SAVE", type: "fixed", value: 2, active: true, minSpend: 20 }, { now: new Date(), lines: [{ category: "hoodie", qty: 1, total: 19 }], customerId: null, usedCodes: [] }).error).toBe("Spend at least 300,000 SYP to use this code.");
  });
  it("uses USD for absent or invalid saved settings", () => {
    for (const raw of [undefined, "bad", { currency: "SYP", rate: 0 }, { currency: "SYP", rate: -1 }, { currency: "SYP", rate: Infinity }]) expect(parseCurrency(raw)).toEqual(DEFAULT_CURRENCY);
  });
  it("reads the existing settings value, and does not hide a read failure", async () => {
    mocks.read.mockResolvedValueOnce({ data: { value: JSON.stringify(syp) }, error: null });
    expect(await loadCurrencySettings()).toEqual(syp);
    mocks.read.mockResolvedValueOnce({ data: null, error: { message: "Offline" } });
    await expect(loadCurrencySettings()).rejects.toThrow("Couldn't load currency settings");
  });
  it("saves only display settings and applies them only after a successful save", async () => {
    applyCurrencyValue(DEFAULT_CURRENCY);
    mocks.write.mockResolvedValueOnce({ error: { message: "Denied" } });
    expect(await saveCurrencySettings(syp)).toBe("Denied");
    expect(formatMoney(19)).toBe("$19");
    mocks.write.mockResolvedValueOnce({ error: null });
    expect(await saveCurrencySettings(syp)).toBeNull();
    expect(mocks.write).toHaveBeenLastCalledWith(expect.objectContaining({ key: "currency_json", value: JSON.stringify(syp) }));
    expect(formatMoney(19)).toBe("285,000 SYP");
  });
  it("rejects invalid manual exchange rates without a write", async () => {
    expect(await saveCurrencySettings({ ...syp, rate: 0 })).toBe("Enter a rate greater than zero.");
    expect(mocks.write).not.toHaveBeenCalled();
  });
});