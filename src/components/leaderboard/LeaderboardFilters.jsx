import { useEffect, useState } from "react";
import { getProblemCount, LEADERBOARD_TIER_OPTIONS } from "../../api/LeaderboardApi";
import Button from "../common/Button";
import RangeSlider from "../problems/RangeSlider";
import TierRangeSlider from "../problems/TierRangeSlider";

function LeaderboardFilters({ filters, onCollapse, updateFilter, resetFilters }) {
  const [problemCount, setProblemCount] = useState(0);

  useEffect(() => {
    let ignore = false;
    getProblemCount().then(
      (count) => {
        if (!ignore) setProblemCount(count);
      },
      () => {},
    );
    return () => {
      ignore = true;
    };
  }, []);

  function updateSolvedFilter(key, value) {
    const isNoLimit = key === "solvedMax" && Number(value) >= problemCount;
    updateFilter(key, isNoLimit ? "" : value);
  }

  const solvedMarkers = [...new Set([0, Math.round(problemCount / 2), problemCount])]
    .map((value) => ({ value, label: String(value) }));

  return (
    <aside className="problem-filter leaderboard-filter" aria-label="리더보드 필터">
      <div className="problem-filter__top">
        <h2>필터</h2>
        <div className="problem-filter__actions">
          <Button variant="ghost" size="small" type="button" onClick={resetFilters}>
            초기화
          </Button>
          <Button
            variant="pearl"
            size="small"
            type="button"
            aria-label="필터 접기"
            onClick={onCollapse}
          >
            ←
          </Button>
        </div>
      </div>

      <section className="filter-section">
        <h3>티어</h3>
        <TierRangeSlider
          filters={filters}
          updateFilter={updateFilter}
          options={LEADERBOARD_TIER_OPTIONS}
        />
      </section>

      {problemCount > 0 && (
      <section className="filter-section filter-section--average">
        <h3>정답 문제 수</h3>
        <RangeSlider
          label="정답 문제 수"
          minKey="solvedMin"
          maxKey="solvedMax"
          filters={{ ...filters, solvedMax: filters.solvedMax || String(problemCount) }}
          range={{ min: 0, max: problemCount, step: 1 }}
          unit="문제"
          markers={solvedMarkers}
          updateFilter={updateSolvedFilter}
        />
      </section>
      )}
    </aside>
  );
}

export default LeaderboardFilters;
