import { Link } from "react-router";
import TierBadge from "../problems/TierBadge";

function formatPercent(value) {
  return `${Number(value).toFixed(1)}%`;
}

// 처음 불러오는 동안 보여줄 빈 줄 수
const SKELETON_ROW_COUNT = 5;
const SKELETON_ROWS = [];
for (let index = 0; index < SKELETON_ROW_COUNT; index += 1) {
  SKELETON_ROWS.push(index);
}

function LeaderboardTable({ entries, isLoading = false }) {
  // 아직 보여줄 결과가 없을 때만 불러오는 중 줄을 보여준다
  // 다시 불러올 때는 이전 결과를 그대로 둔다
  const showSkeleton = isLoading && entries.length === 0;

  return (
    <div
      className="leaderboard-table"
      role="table"
      aria-label="리더보드"
      aria-busy={isLoading}
    >
      <div className="leaderboard-table__row leaderboard-table__row--head" role="row">
        <span role="columnheader">순위</span>
        <span role="columnheader">유저</span>
        <span role="columnheader">티어</span>
        <span role="columnheader">정답 문제 수</span>
        <span role="columnheader">점수</span>
        <span role="columnheader">정답률</span>
        <span role="columnheader">연속 풀이</span>
      </div>

      {entries.map((entry) => (
        <Link
          to={`/users/${entry.userId}`}
          className={`leaderboard-table__row ${
            entry.isCurrentUser ? "is-current-user" : ""
          }`.trim()}
          role="row"
          key={entry.userId}
        >
          <span className="leaderboard-rank" role="cell">
            #{entry.rank}
          </span>
          <span className="leaderboard-user" role="cell">
            <strong>{entry.name}</strong>
            {entry.isCurrentUser && <small>나</small>}
          </span>
          <span role="cell">
            <TierBadge tier={entry.tier} showName />
          </span>
          <span role="cell">{entry.solvedCount.toLocaleString()}문제</span>
          <span role="cell">{entry.score.toLocaleString()}점</span>
          <span role="cell">{formatPercent(entry.successRate)}</span>
          <span role="cell">{entry.streak.toLocaleString()}일</span>
        </Link>
      ))}

      {showSkeleton && (
        <>
          {SKELETON_ROWS.map((rowIndex) => (
            <div
              className="leaderboard-table__row leaderboard-table__row--skeleton"
              aria-hidden="true"
              key={rowIndex}
            >
              <span className="leaderboard-table__skeleton" />
              <span className="leaderboard-table__skeleton" />
              <span className="leaderboard-table__skeleton" />
              <span className="leaderboard-table__skeleton" />
              <span className="leaderboard-table__skeleton" />
              <span className="leaderboard-table__skeleton" />
              <span className="leaderboard-table__skeleton" />
            </div>
          ))}
        </>
      )}

      {!showSkeleton && entries.length === 0 && (
        <div className="leaderboard-table__empty" role="row">
          조건에 맞는 유저가 없습니다.
        </div>
      )}
    </div>
  );
}

export default LeaderboardTable;
