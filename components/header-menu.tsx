// 역할: 헤더 Menu 드롭다운 본문. 상단 All·New·Clothes·SkateBoard·SALE과 하단 Brand 필터 버튼, 항목별 상품 수와 좁은 화면 완료 버튼을 그리고, 페이드아웃이 끝나면 드롭다운을 언마운트합니다.
"use client";

import { useMemo, type Dispatch, type SetStateAction } from "react";

import { useCatalogFilter } from "@/contexts/catalog-filter-context";
import type { useLocale } from "@/contexts/locale-context";
import { menuGroups, menuLeafTops, menuNewItem, menuRootAll } from "@/data/navigation";
import { countProductsForFilter, filterProducts } from "@/lib/catalog-filter";
import type { Locale, NavigationItem } from "@/types/store";

import styles from "./header.module.css";
import menuStyles from "./header-menu.module.css";

export function HeaderMenuDropdown({
  copy,
  locale,
  isMenuOpen,
  setIsMenuMounted,
  isMenuVisible,
  isNarrowViewport,
  handleMenuSelection,
  onDone,
}: Readonly<{
  copy: ReturnType<typeof useLocale>["copy"];
  locale: Locale;
  isMenuOpen: boolean;
  setIsMenuMounted: Dispatch<SetStateAction<boolean>>;
  isMenuVisible: boolean;
  isNarrowViewport: boolean;
  handleMenuSelection: (itemId: string) => void;
  onDone: () => void;
}>) {
  const { catalogProducts, isSelected, selectedIds } = useCatalogFilter();

  // 홈 그리드가 카탈로그를 알려 준 경우에만 항목별 상품 수를 계산합니다.
  const counts = useMemo(() => {
    if (!catalogProducts) {
      return null;
    }

    const ids = [
      menuNewItem.id,
      ...menuLeafTops.map((item) => item.id),
      ...menuGroups.flatMap((group) => group.items.map((item) => item.id)),
    ];
    return new Map(ids.map((id) => [id, countProductsForFilter(catalogProducts, id)]));
  }, [catalogProducts]);

  const resultCount = useMemo(
    () =>
      catalogProducts ? filterProducts(catalogProducts, selectedIds).length : null,
    [catalogProducts, selectedIds],
  );

  /** 상품 수 배지를 붙인 필터 버튼. 0개 항목은 흐리게 막되, 이미 고른 항목은 해제할 수 있게 둡니다. */
  const renderItem = (item: NavigationItem, className?: string) => {
    const count = counts?.get(item.id);
    const pressed = isSelected(item.id);
    const isEmpty = count === 0 && !pressed;

    return (
      <button
        aria-pressed={pressed}
        className={className}
        data-menu-item
        disabled={isEmpty}
        key={item.id}
        onClick={() => handleMenuSelection(item.id)}
        type="button"
      >
        {item.label[locale]}
        {count !== undefined ? (
          <span aria-hidden="true" className={menuStyles.count}>
            {count}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div
      className={
        isMenuVisible
          ? `${styles.menuDropdown} ${styles.menuDropdownVisible} ${menuStyles.dropdown}`
          : `${styles.menuDropdown} ${menuStyles.dropdown}`
      }
      id="store-menu-dropdown"
      onTransitionEnd={(event) => {
        if (
          event.target !== event.currentTarget ||
          event.propertyName !== "opacity" ||
          isMenuOpen ||
          isMenuVisible
        ) {
          return;
        }

        setIsMenuMounted(false);
      }}
    >
      {/* 상단: All·New | Clothes | SkateBoard | SALE */}
      <section className={`${styles.leafTopSection} ${styles.menuAll}`}>
        <button
          aria-pressed={isSelected(menuRootAll.id)}
          className={styles.leafTopButton}
          data-menu-item
          onClick={() => handleMenuSelection(menuRootAll.id)}
          type="button"
        >
          {menuRootAll.label[locale]}
        </button>
        {renderItem(menuNewItem, `${styles.leafTopButton} ${menuStyles.newButton}`)}
      </section>

      {menuGroups
        .filter((group) => group.id !== "brand")
        .map((group) => (
          <section
            aria-labelledby={`store-menu-group-${group.id}`}
            className={group.id === "clothes" ? styles.menuClothes : styles.menuSkate}
            key={group.id}
            role="group"
          >
            <p className={styles.groupHeading} id={`store-menu-group-${group.id}`}>
              {group.label[locale]}
            </p>
            {group.items.map((item) => renderItem(item))}
          </section>
        ))}

      {menuLeafTops.map((item) => (
        <section
          className={`${styles.leafTopSection} ${styles.menuSale}`}
          key={item.id}
        >
          {renderItem(item, styles.leafTopButton)}
        </section>
      ))}

      {/* 하단: Brand — Clothes 아래부터 가로로 펼쳐 스크롤 없이 표시 */}
      {menuGroups
        .filter((group) => group.id === "brand")
        .map((group) => (
          <section
            aria-labelledby={`store-menu-group-${group.id}`}
            className={styles.brandSection}
            key={group.id}
            role="group"
          >
            <p className={styles.groupHeading} id={`store-menu-group-${group.id}`}>
              {group.label[locale]}
            </p>
            <div className={styles.brandItems}>
              {group.items.map((item) => renderItem(item))}
            </div>
          </section>
        ))}

      {/* 좁은 화면: 메뉴가 결과를 가리므로 결과 수를 보여 주는 완료 버튼으로 닫습니다. */}
      {isNarrowViewport && resultCount !== null ? (
        <button
          aria-label={copy.menuShowResults.replace("{count}", String(resultCount))}
          className={`${styles.leafTopButton} ${menuStyles.doneButton}`}
          onClick={onDone}
          type="button"
        >
          <span aria-hidden="true" className={menuStyles.doneCheck}>
            ✓
          </span>
          <span aria-hidden="true">{resultCount}</span>
        </button>
      ) : null}
    </div>
  );
}
