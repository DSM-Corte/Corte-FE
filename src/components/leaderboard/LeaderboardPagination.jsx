import { LEADERBOARD_PAGE_SIZE_OPTIONS } from "../../api/LeaderboardApi";
import Pagination from "../common/Pagination";

function LeaderboardPagination({ pagination, onPageChange, onPageSizeChange }) {
  return (
    <div className="problem-pagination">
      <p className="problem-pagination__summary">
        {pagination.totalCount === 0
          ? "표시할 유저가 없습니다."
          : `${pagination.startIndex.toLocaleString()}-${pagination.endIndex.toLocaleString()} / ${pagination.totalCount.toLocaleString()}명`}
      </p>

      {/* 페이지 번호 버튼은 공통 Pagination을 쓴다. 한 페이지뿐이어도 칸 배치가 유지되게 감싼다 */}
      <div className="problem-pagination__controls">
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={onPageChange}
          label="리더보드 페이지"
        />
      </div>

      <label className="problem-pagination__size">
        <span>페이지당</span>
        <select
          className="input"
          value={pagination.pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
        >
          {LEADERBOARD_PAGE_SIZE_OPTIONS.map((pageSize) => (
            <option value={pageSize} key={pageSize}>
              {pageSize}명
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default LeaderboardPagination;
