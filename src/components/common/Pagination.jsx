import "./Pagination.css";

// 지금 페이지를 가운데에 두고 최대 5개 번호를 보여준다
function getVisiblePages(currentPage, totalPages) {
  const pageCount = Math.min(5, totalPages);
  const startPage = Math.min(
    Math.max(currentPage - Math.floor(pageCount / 2), 1),
    Math.max(totalPages - pageCount + 1, 1),
  );

  return Array.from({ length: pageCount }, (_, index) => startPage + index);
}

// 여러 목록 화면이 같이 쓰는 페이지 이동 버튼
// currentPage는 1부터 센다. 서버가 0부터 세면 호출하는 쪽에서 1을 더해서 넘긴다
function Pagination({ currentPage, totalPages, onPageChange, label = "페이지 이동" }) {
  if (totalPages <= 1) {
    return null;
  }

  const visiblePages = getVisiblePages(currentPage, totalPages);

  return (
    <nav className="pagination" aria-label={label}>
      <button
        type="button"
        className="pagination__button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="이전 페이지"
      >
        ‹
      </button>

      {visiblePages.map((page) => (
        <button
          type="button"
          className={`pagination__button ${page === currentPage ? "is-active" : ""}`.trim()}
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? "page" : undefined}
          key={page}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        className="pagination__button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="다음 페이지"
      >
        ›
      </button>
    </nav>
  );
}

export default Pagination;
