import { useEffect, useMemo, useState } from "react";
import { LIST_PAGE_SIZE, listPagerMeta } from "@/lib/list-pager";

/** 筛选结果分页；`resetKey` 变化时回到第 1 页（通常传 `JSON.stringify(applied)`） */
export function useListPager<T>(rows: T[], resetKey: unknown, pageSize = LIST_PAGE_SIZE) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [resetKey, pageSize]);

  const totalRows = rows.length;
  const { totalPages, safePage, start, end } = listPagerMeta(totalRows, page, pageSize);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const slice = useMemo(() => rows.slice(start, end), [rows, start, end]);

  return { page: safePage, setPage, totalPages, totalRows, slice, pageSize };
}