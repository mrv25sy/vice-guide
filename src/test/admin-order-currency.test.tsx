import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import { ADMIN_EMAIL } from "@/config";
import { applyCurrencyValue } from "@/lib/currency";
import { Route } from "@/routes/admin";
import { ReceiptsTab } from "@/components/admin/ReceiptsTab";

const mocks = vi.hoisted(() => ({ email: "", write: vi.fn() }));
vi.mock("@/lib/store-client", () => {
  const client = {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: "ui-only-admin", email: mocks.email } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
    rpc: async () => ({ data: true }),
    from: () => ({
      select: () => ({ order: async () => ({ data: [{
        id: "ui-only-order", order_code: "TEST-CURRENCY", total: 19, status: "Pending", name: "UI fixture", phone: "", governorate: "", address: "", notes: null, created_at: "2026-12-28T12:00:00Z",
        items: [{ kind: "product", qty: 1, unitPrice: 19, pieces: [{ name: "Hoodie", color: "Black", size: "M" }] }, { kind: "receipt", image: "https://images.example.com/receipt.jpg" }],
      }] }) }),
      update: mocks.write, delete: mocks.write, insert: mocks.write, upsert: mocks.write,
    }),
  };
  return { supabase: client, storeClient: client };
});
afterEach(cleanup);

describe("admin order currency display", () => {
  it("converts order total and line amount to SYP without writing an order", async () => {
    mocks.email = ADMIN_EMAIL;
    applyCurrencyValue({ currency: "SYP", rate: 15_000 });
    const Admin = Route.options.component as ComponentType;
    render(<Admin />);
    expect(await screen.findByText("TEST-CURRENCY · 285,000 SYP")).toBeInTheDocument();
    expect(screen.getByText("1 × Hoodie (Black, M) — 285,000 SYP")).toBeInTheDocument();
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it("restores USD totals and line amounts with USD display", async () => {
    mocks.email = ADMIN_EMAIL;
    applyCurrencyValue({ currency: "USD", rate: 15_000 });
    const Admin = Route.options.component as ComponentType;
    render(<Admin />);
    expect(await screen.findByText("TEST-CURRENCY · $19")).toBeInTheDocument();
    expect(screen.getByText("1 × Hoodie (Black, M) — $19")).toBeInTheDocument();
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it("uses SYP for the receipt summary and each receipt total", async () => {
    applyCurrencyValue({ currency: "SYP", rate: 15_000 });
    render(<ReceiptsTab />);
    expect(await screen.findByText("1 receipts · 285,000 SYP")).toBeInTheDocument();
    expect(screen.getByText("285,000 SYP")).toBeInTheDocument();
    expect(mocks.write).not.toHaveBeenCalled();
  });
});