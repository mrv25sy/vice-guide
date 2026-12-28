import { describe, expect, it } from "vitest";
import { matchesOrderFilter, orderGlowClass } from "@/lib/order-status";

describe("My orders display", () => {
  const statuses = ["Pending", "Confirmed", "Processing", "Shipped", "Completed", "Delivered", "Canceled", "Declined", "Missing"];
  it("shows active and finished orders together with All", () => {
    expect(statuses.filter((s) => matchesOrderFilter(s, "All"))).toEqual(statuses);
  });
  it("limits Active to unfinished orders", () => {
    expect(statuses.filter((s) => matchesOrderFilter(s, "Active"))).toEqual(["Pending", "Confirmed", "Processing", "Shipped"]);
  });
  it("limits History to finished orders and missing records", () => {
    expect(statuses.filter((s) => matchesOrderFilter(s, "History"))).toEqual(["Completed", "Delivered", "Canceled", "Declined", "Missing"]);
  });
  it("gives completed orders a green glow", () => {
    expect(orderGlowClass("Completed")).toBe("order-glow-success");
    expect(orderGlowClass("delivered")).toBe("order-glow-success");
  });
  it("gives canceled and declined orders a red glow", () => {
    expect(orderGlowClass("Canceled")).toBe("order-glow-danger");
    expect(orderGlowClass("declined")).toBe("order-glow-danger");
  });
  it("does not give unfinished or missing orders a completion glow", () => {
    expect(["Pending", "Confirmed", "Processing", "Shipped", "Missing"].map(orderGlowClass)).toEqual(["", "", "", "", ""]);
  });
});