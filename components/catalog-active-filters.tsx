// 역할: 홈 헤더 nav 바로 아래에 지금 걸린 메뉴 필터를 칩으로 보여 주고, 칩 하나 또는 전체를 바로 해제하게 합니다.
"use client";

import { useCatalogFilter } from "@/contexts/catalog-filter-context";
import { useLocale } from "@/contexts/locale-context";
import { getFilterLabel } from "@/data/navigation";

import styles from "./catalog-active-filters.module.css";

/** 칩 순서를 메뉴 순서와 맞추기 위한 기준 (NEW·SALE 먼저, 그다음 카테고리·브랜드) */
const LEADING_IDS = ["new", "sale"];

export function CatalogActiveFilters() {
  const { clearFilters, selectedIds, toggleFilter } = useCatalogFilter();
  const { copy, locale } = useLocale();

  if (selectedIds.size === 0) {
    return null;
  }

  const ids = [
    ...LEADING_IDS.filter((id) => selectedIds.has(id)),
    ...[...selectedIds].filter((id) => !LEADING_IDS.includes(id)),
  ];

  return (
    <ul aria-label={copy.activeFilters} className={styles.chips}>
      {ids.map((id) => {
        const label = getFilterLabel(id, locale) ?? id;

        return (
          <li key={id}>
            <button
              aria-label={copy.removeFilter.replace("{label}", label)}
              className={styles.chip}
              onClick={() => toggleFilter(id)}
              type="button"
            >
              <span aria-hidden="true">{label}</span>
              {/* × 문자도 글꼴 기준선 차이로 처지므로 SVG로 그려 라벨과 중앙을 맞춤 */}
              <svg
                aria-hidden="true"
                className={styles.chipIcon}
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2.6"
                viewBox="0 0 24 24"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </li>
        );
      })}
      {ids.length > 1 ? (
        <li>
          <button
            aria-label={copy.clearFilters}
            className={styles.clear}
            onClick={clearFilters}
            type="button"
          >
            {/* 글꼴마다 기준선이 다른 ↺ 문자 대신 SVG로 그려 칩 글자와 세로 중앙을 맞춤 */}
            <svg
              aria-hidden="true"
              className={styles.clearIcon}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.4"
              viewBox="0 0 24 24"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </button>
        </li>
      ) : null}
    </ul>
  );
}
