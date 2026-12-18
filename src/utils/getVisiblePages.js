export function getVisiblePages(currentPage, totalPages) {
  const pageCount = Math.min(5, totalPages);
  const startPage = Math.min(
    Math.max(currentPage - Math.floor(pageCount / 2), 1),
    Math.max(totalPages - pageCount + 1, 1),
  );

  return Array.from({ length: pageCount }, (_, index) => startPage + index);
}
