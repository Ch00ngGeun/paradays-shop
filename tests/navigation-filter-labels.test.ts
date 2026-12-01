// 역할: 메뉴 밖(선택 칩)에서 쓰는 필터 이름이 그룹 전체·겹치는 Acc를 구분하는지 검증합니다.
import { describe, expect, it } from "vitest";

import { getFilterLabel } from "@/data/navigation";

describe("getFilterLabel", () => {
  it("names group-wide filters after their group", () => {
    expect(getFilterLabel("clothes-all", "en")).toBe("Clothes");
    expect(getFilterLabel("skateboard-all", "ko")).toBe("스케이트보드");
    expect(getFilterLabel("brand-all", "en")).toBe("Brand");
  });

  it("prefixes the duplicated Acc items with their group", () => {
    expect(getFilterLabel("clothes-acc", "en")).toBe("Clothes Acc");
    expect(getFilterLabel("skate-acc", "ko")).toBe("스케이트보드 Acc");
  });

  it("uses plain labels for other items and returns null for unknown ids", () => {
    expect(getFilterLabel("deck", "ko")).toBe("데크");
    expect(getFilterLabel("brand-april", "en")).toBe("April");
    expect(getFilterLabel("new", "ko")).toBe("New");
    expect(getFilterLabel("sale", "en")).toBe("SALE");
    expect(getFilterLabel("unknown", "en")).toBeNull();
  });
});
