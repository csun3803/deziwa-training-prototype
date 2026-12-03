/** 管理端列表默认每页条数（与 dzw-aq listPager 一致） */
export const LIST_PAGE_SIZE = 10;

/** app.js listPagerPageNums：页码 + 省略号 */
export function listPagerPageNums(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 1) return [1];
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) {
    if (total <= 4) return Array.from({ length: total }, (_, i) => i + 1);
    return [1, 2, 3, "ellipsis", total];
  }
  if (current >= total - 2) return [1, "ellipsis", total - 2, total - 1, total];
  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
}

export function listPagerMeta(totalRows: number, page: number, pageSize = LIST_PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize) || 1);
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return { totalPages, safePage, start, end: start + pageSize };
}