import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PaymentTab } from "@/components/admin/PaymentTab";
import { ColorsEditor } from "@/components/admin/ColorsEditor";

const mocks = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn() }));
vi.mock("@/lib/store-client", () => ({ storeClient: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.read }) }), upsert: mocks.write }) }, supabase: {} }));
vi.mock("@/lib/store-settings", () => ({ loadPaymentSettings: async () => ({ methods: [], header: "" }), savePaymentSettings: vi.fn(), fileToCompactDataUrl: vi.fn() }));
vi.mock("@/data/products", () => ({ imageName: () => "", resolveImage: (s: string) => s, withImageName: (s: string) => s }));
beforeEach(() => { vi.clearAllMocks(); mocks.read.mockResolvedValue({ data: null, error: null }); mocks.write.mockResolvedValue({ error: null }); });
afterEach(cleanup);
describe("currency and color controls", () => {
  it("stages currency and rate changes and writes only when Save is pressed", async () => {
    render(<PaymentTab />);
    fireEvent.click(await screen.findByRole("checkbox", { name: "Show prices in Syrian pounds (SYP)" }));
    fireEvent.change(screen.getByLabelText("Syrian pounds per $1"), { target: { value: "15000" } });
    expect(mocks.write).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save currency settings" }));
    await waitFor(() => expect(mocks.write).toHaveBeenCalledWith(expect.objectContaining({ value: '{"currency":"SYP","rate":15000}' })));
  });
  it("does not save an empty or zero exchange rate", async () => {
    render(<PaymentTab />);
    const rate = await screen.findByLabelText("Syrian pounds per $1");
    fireEvent.change(rate, { target: { value: "" } });
    expect(screen.getByRole("button", { name: "Save currency settings" })).toBeDisabled();
    fireEvent.change(rate, { target: { value: "0" } });
    expect(screen.getByRole("button", { name: "Save currency settings" })).toBeDisabled();
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it("prevents currency edits until a failed load is successfully retried", async () => {
    mocks.read.mockResolvedValueOnce({ data: null, error: { message: "Offline" } });
    render(<PaymentTab />);
    fireEvent.click(await screen.findByRole("button", { name: "Reload currency settings" }));
    await screen.findByLabelText("Syrian pounds per $1");
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it("stages information on only the edited color and preserves its stock and photos", () => {
    const onChange = vi.fn();
    const colors = [{ name: "Black", hex: "#000000", sizeStock: { M: 3 }, images: ["black.png"] }, { name: "White", hex: "#ffffff" }];
    render(<ColorsEditor colors={colors} sizes={["M"]} onChange={onChange} />);
    fireEvent.change(screen.getAllByLabelText("Info / note for this color (optional)")[0]!, { target: { value: "Heavyweight black fabric" } });
    expect(onChange).toHaveBeenCalledWith([{ ...colors[0], info: "Heavyweight black fabric" }, colors[1]]);
    expect(mocks.write).not.toHaveBeenCalled();
  });
});