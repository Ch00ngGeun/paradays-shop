// 역할: 메뉴 다중 선택 → 카탈로그 필터(OR/AND) 동작을 검증합니다.
import { describe, expect, it } from "vitest";

import { products } from "@/data/products";
import {
  countProductsForFilter,
  filterProducts,
  nextSelectedFilterIds,
} from "@/lib/catalog-filter";

describe("catalog-filter", () => {
  it("ORs categories across Clothes/Skate and ANDs with Brand", () => {
    const selected = new Set(["top", "deck", "brand-butter"]);
    const result = filterProducts(products, selected);
    const ids = result.map((product) => product.id).sort();

    expect(ids).toEqual(["dekeyzer-deck", "plaid-overshirt"]);
  });

  it("ORs multiple brands", () => {
    const selected = new Set(["brand-butter", "brand-april", "brand-polar"]);
    const result = filterProducts(products, selected);

    expect(
      result.every((product) => ["Butter", "April", "Polar"].includes(product.brand)),
    ).toBe(true);
    expect(result.length).toBeGreaterThanOrEqual(3);
  });

  it("clears all filters when root All is toggled", () => {
    const next = nextSelectedFilterIds(new Set(["top", "brand-butter"]), "all");
    expect([...next]).toEqual([]);
  });

  it("replaces group All when a specific item is chosen", () => {
    const withAll = nextSelectedFilterIds(new Set(), "clothes-all");
    expect(withAll.has("clothes-all")).toBe(true);

    const withTop = nextSelectedFilterIds(withAll, "top");
    expect(withTop.has("clothes-all")).toBe(false);
    expect(withTop.has("top")).toBe(true);
  });

  it("shows only featured products for NEW and ANDs it with other dimensions", () => {
    const newOnly = filterProducts(products, new Set(["new"]));
    expect(newOnly.map((product) => product.id).sort()).toEqual([
      "odwyer-deck-8-5",
      "odwyer-sync-deck",
    ]);
    expect(filterProducts(products, new Set(["new", "top"]))).toEqual([]);
  });

  it("toggles NEW independently of other groups", () => {
    const withNew = nextSelectedFilterIds(new Set(["deck"]), "new");
    expect([...withNew].sort()).toEqual(["deck", "new"]);
    expect([...nextSelectedFilterIds(withNew, "new")]).toEqual(["deck"]);
  });

  it("counts products per menu item on its own", () => {
    expect(countProductsForFilter(products, "deck")).toBe(4);
    expect(countProductsForFilter(products, "skateboard-all")).toBe(5);
    expect(countProductsForFilter(products, "bottoms")).toBe(0);
    expect(countProductsForFilter(products, "brand-butter")).toBe(2);
    expect(countProductsForFilter(products, "new")).toBe(2);
    expect(countProductsForFilter(products, "sale")).toBe(1);
    expect(countProductsForFilter(products, "all")).toBe(products.length);
    expect(countProductsForFilter(products, "brand-all")).toBe(products.length);
  });
});
