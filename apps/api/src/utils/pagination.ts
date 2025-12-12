export function getPagination(page: number, pageSize: number) {
  const safePageSize = Math.max(1, Math.min(pageSize, 48));
  const safePage = Math.max(1, page);
  const skip = (safePage - 1) * safePageSize;
  const take = safePageSize;

  return { page: safePage, pageSize: safePageSize, skip, take };
}
