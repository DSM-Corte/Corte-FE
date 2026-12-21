import { useState } from "react";
import { useSearchParams } from "react-router";
import Button from "../components/common/Button";
import CollapsedProblemFilter from "../components/problems/CollapsedProblemFilter";
import ProblemFilters from "../components/problems/ProblemFilters";
import ProblemPagination from "../components/problems/ProblemPagination";
import ProblemSearchForm from "../components/problems/ProblemSearchForm";
import ProblemSort from "../components/problems/ProblemSort";
import ProblemTable from "../components/problems/ProblemTable";
import useProblemList from "../hooks/useProblemList";
import "./ProblemListPage.css";

function ProblemListContent({ onRetry, searchParams }) {
  const {
    error,
    loading,
    filters,
    pagination,
    problems,
    searchInput,
    sortDirection,
    sortKey,
    tagOptions,
    resetFilters,
    setCurrentPage,
    setSearchInput,
    submitSearch,
    updateFilter,
    updatePageSize,
    updateSort,
  } = useProblemList(searchParams);
  // 좁은 화면에서는 목록이 먼저 보이게 필터를 접어서 시작한다
  const [isFilterOpen, setIsFilterOpen] = useState(() => window.innerWidth > 1100);

  return (
    <main
      className={
        isFilterOpen
          ? "problem-shell"
          : "problem-shell problem-shell--filter-collapsed"
      }
    >
      {isFilterOpen ? (
        <ProblemFilters
          filters={filters}
          tagOptions={tagOptions}
          onCollapse={() => setIsFilterOpen(false)}
          updateFilter={updateFilter}
          resetFilters={resetFilters}
        />
      ) : (
        <CollapsedProblemFilter onExpand={() => setIsFilterOpen(true)} />
      )}

      <section className="problem-content">
        <ProblemSearchForm
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={submitSearch}
        />

        {/* 불러오는 중이거나 실패했을 때는 0문제로 보이지 않게 숫자를 숨긴다 */}
        <p className="problem-count">
          {!loading && !error && (
            <>
              <strong>{pagination.totalCount.toLocaleString()}</strong>문제
            </>
          )}
        </p>

        <ProblemSort
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={updateSort}
        />
        {error ? (
          <div className="problem-list-error" role="alert">
            <p>{error}</p>
            <Button variant="ghost" size="small" type="button" onClick={onRetry}>
              다시 시도
            </Button>
          </div>
        ) : loading ? (
          <p className="problem-list-loading" role="status">문제를 불러오는 중입니다.</p>
        ) : (
          <ProblemTable problems={problems} />
        )}
        {!loading && !error && <ProblemPagination
          pagination={pagination}
          onPageChange={setCurrentPage}
          onPageSizeChange={updatePageSize}
        />}
      </section>
    </main>
  );
}

// 다시 시도하면 목록 화면을 새로 그려 문제 목록을 처음부터 다시 불러온다
function ProblemListPage() {
  // 주소가 바뀌면 새 목록의 필터를 주소 기준으로 초기화한다.
  const [searchParams] = useSearchParams();
  const [retryCount, setRetryCount] = useState(0);

  return (
    <ProblemListContent
      key={`${searchParams}:${retryCount}`}
      searchParams={searchParams}
      onRetry={() => setRetryCount((count) => count + 1)}
    />
  );
}

export default ProblemListPage;
