import { describe, expect, it } from "vitest";
import { defaultHomepageOrder, normalizeHomepageOrder, moveHomepageSection } from "@/data/homepage-order";

describe("homepage order", () => {
  it("keeps the original layout until an order is saved", () => {
    const order = normalizeHomepageOrder(null, ["Winter Basics"]);
    expect(order).toEqual(defaultHomepageOrder(["Winter Basics"]));
    expect(order.indexOf("singles")).toBeLessThan(order.indexOf("section:Winter Basics"));
  });
  it("moves an individual custom section before Singles and retains it after loading", () => {
    let order = defaultHomepageOrder(["Winter Basics", "Summer"]);
    order = moveHomepageSection(order, "section:Winter Basics", -1);
    order = moveHomepageSection(order, "section:Winter Basics", -1);
    const loaded = normalizeHomepageOrder(JSON.parse(JSON.stringify(order)), ["Winter Basics", "Summer"]);
    expect(loaded.indexOf("section:Winter Basics")).toBeLessThan(loaded.indexOf("singles"));
    expect(loaded.indexOf("section:Summer")).toBeGreaterThan(loaded.indexOf("singles"));
  });
  it("removes obsolete and duplicate entries while including new sections", () => {
    const order = normalizeHomepageOrder(["singles", "singles", "section:Deleted", 7], ["New"]);
    expect(order.filter((id) => id === "singles")).toHaveLength(1);
    expect(order).not.toContain("section:Deleted");
    expect(order).toContain("section:New");
  });
  it("does not move beyond the ends", () => {
    expect(moveHomepageSection(["singles", "bundles"], "singles", -1)).toEqual(["singles", "bundles"]);
    expect(moveHomepageSection(["singles", "bundles"], "bundles", 1)).toEqual(["singles", "bundles"]);
  });
});