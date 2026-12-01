// 역할: 홈 Menu 필터의 New·항목별 상품 수·빈 항목 비활성·헤더에 붙은 선택 칩 해제·모바일 완료 버튼·hover 후 클릭 유지를 검증합니다.
import { expect, test, type Page } from "@playwright/test";

const dropdown = (page: Page) => page.locator("#store-menu-dropdown");
const productList = (page: Page) =>
  page.getByRole("list", { name: "PARADAYS products" });

async function openWithKeyboard(page: Page) {
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.press("ArrowDown");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
}

test("hovering then clicking Menu keeps the dropdown open", async ({ page }) => {
  await page.goto("/");
  await expect(productList(page)).not.toHaveAttribute("aria-busy", "true");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.hover();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

test("New shows only featured products and chips clear filters", async ({ page }) => {
  await page.goto("/");
  await expect(productList(page)).not.toHaveAttribute("aria-busy", "true");
  await openWithKeyboard(page);

  // 상품 없는 항목은 비활성, 개수는 접근 이름에 섞이지 않음
  await expect(dropdown(page).getByRole("button", { name: "Bottoms" })).toBeDisabled();
  await expect(
    dropdown(page).getByRole("button", { name: "New", exact: true }),
  ).toBeEnabled();
  // 맨 앞 전체(All)도 다른 항목처럼 상품 수(전체 카탈로그 8개)를 보여 줌
  await expect(dropdown(page).locator("[data-menu-item]").first()).toHaveText("All8");

  await dropdown(page).getByRole("button", { name: "New", exact: true }).press("Enter");
  await dropdown(page)
    .getByRole("button", { name: "Deck", exact: true })
    .press("Enter");
  await page.getByRole("button", { name: "Menu", exact: true }).press("Escape");

  await expect(productList(page).getByRole("listitem")).toHaveCount(2);
  // 칩 행은 헤더(nav 바로 아래)에 붙어 헤더와 함께 숨고 나타남
  const chips = page
    .getByRole("banner")
    .getByRole("list", { name: "Selected filters" });
  await expect(chips.getByRole("button")).toHaveText(["New", "Deck", ""]);

  await chips.getByRole("button", { name: "Remove New filter" }).click();
  await expect(productList(page).getByRole("listitem")).toHaveCount(4);
  await expect(chips.getByRole("button", { name: "Clear all filters" })).toHaveCount(0);

  await chips.getByRole("button", { name: "Remove Deck filter" }).click();
  await expect(chips).toHaveCount(0);
  await expect(productList(page).getByRole("listitem")).toHaveCount(8);
});

test("a selected item stays removable even when the menu shows it as empty", async ({
  page,
}) => {
  await page.goto("/");
  await expect(productList(page)).not.toHaveAttribute("aria-busy", "true");
  await openWithKeyboard(page);
  await dropdown(page).getByRole("button", { name: "Top", exact: true }).press("Enter");
  await dropdown(page).getByRole("button", { name: "Deathwish" }).press("Enter");
  await page.getByRole("button", { name: "Menu", exact: true }).press("Escape");
  await expect(page.getByText("No matching products yet.")).toBeVisible();
  await page.getByRole("button", { name: "Clear all filters" }).click();
  await expect(productList(page).getByRole("listitem")).toHaveCount(8);
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });

  test("44px touch targets and a done button that shows the result count", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(productList(page)).not.toHaveAttribute("aria-busy", "true");
    await page.getByRole("button", { name: "Menu", exact: true }).tap();
    await expect(dropdown(page)).toBeVisible();

    const heights = await dropdown(page)
      .locator("[data-menu-item]")
      .evaluateAll((items) =>
        items.map((item) => {
          const rect = item.getBoundingClientRect();
          const hitArea = getComputedStyle(item, "::after");
          const extra =
            hitArea.content !== "none" ? Math.max(0, -parseFloat(hitArea.top) * 2) : 0;
          return Math.round(rect.height + extra);
        }),
      );
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);

    await dropdown(page).getByRole("button", { name: "Deck", exact: true }).tap();
    const done = page.getByRole("button", { name: "Show 4 products" });
    await done.tap();
    await expect(
      page.getByRole("button", { name: "Menu", exact: true }),
    ).toHaveAttribute("aria-expanded", "false");
    await expect(productList(page).getByRole("listitem")).toHaveCount(4);
  });
});
