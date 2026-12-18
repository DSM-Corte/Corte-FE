import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { isAdmin } from "../api/AuthApi";
import { getCustomProblemSets, getWorkbookCatalogWithProgress } from "../api/ProblemSetApi";
import TierRangeSlider from "../components/problems/TierRangeSlider";
import { createDefaultFilters, getTierRankIndex, tierRankOptions } from "../components/problems/problemListConfig";
import Button from "../components/common/Button";
import TierBadge from "../components/problems/TierBadge";
import { problemSetDefinitions } from "../data/problemSetDefinitions";
import "./ProblemSetsPage.css";

function getProgress(problems) {
  if (problems.length === 0) {
    return 0;
  }

  const solvedCount = problems.filter((problem) => problem.solved).length;

  return Math.round((solvedCount / problems.length) * 100);
}

function ProblemSetsPage() {
  const [filters, setFilters] = useState(createDefaultFilters);
  const [catalog, setCatalog] = useState([]);
  const [customProblemSets, setCustomProblemSets] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchProblems() {
      setIsLoading(true);
      setError("");

      try {
        const [result, workbooks] = await Promise.all([
          getWorkbookCatalogWithProgress(),
          getCustomProblemSets(),
        ]);
        if (!ignore) {
          setCatalog(result);
          setCustomProblemSets(workbooks);
        }
      } catch (error) {
        if (!ignore) setError(error.message);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    fetchProblems();

    return () => {
      ignore = true;
    };
  }, [reloadCount]);

  const { tierMinIndex, tierMaxIndex } = filters;
  const problems = useMemo(() => catalog.filter((problem) => {
    const rank = getTierRankIndex(problem.tier);
    return rank >= Number(tierMinIndex) && rank <= Number(tierMaxIndex);
  }), [catalog, tierMinIndex, tierMaxIndex]);
  const range = new URLSearchParams({
    minTier: tierRankOptions[tierMinIndex],
    maxTier: tierRankOptions[tierMaxIndex],
  });

  const allTiers = Number(tierMinIndex) === 0 && Number(tierMaxIndex) === tierRankOptions.length - 1;
  const problemSets = useMemo(
    () =>
      [
        ...customProblemSets.map((problemSet) => ({
          ...problemSet,
          isCustom: true,
          problems: problems.filter((problem) =>
            problemSet.problemIds.includes(problem.id),
          ),
        })),
        ...problemSetDefinitions.map((definition) => ({
          ...definition,
          isCustom: false,
          problems: problems.filter(definition.filter),
        })),
      ].filter((problemSet) => (allTiers && problemSet.isCustom) || problemSet.problems.length > 0).map((problemSet) => ({
        ...problemSet,
        solvedCount: problemSet.problems.filter((problem) => problem.solved).length,
        progress: getProgress(problemSet.problems),
      })),
    [customProblemSets, problems, allTiers],
  );

  return (
    <main className="problem-sets-page">
      <section className="problem-sets-hero problem-sets-hero--with-action">
        <div>
          <p className="problem-sets-hero__eyebrow">Problem Sets</p>
          <h1>목표에 맞는 문제 묶음으로 이어서 풀어보세요</h1>
          <p>
            현재 문제 데이터를 기준으로 추천 문제집을 구성했습니다.
          </p>
        </div>
        {/* 서버가 문제집 쓰기를 관리자에게만 허용해서 버튼도 관리자에게만 보여준다 */}
        {isAdmin() && (
          <Link to="/problem-sets/new" className="problem-sets-create-link">
            문제집 만들기
          </Link>
        )}
      </section>

      <section className="problem-sets-tiers" aria-label="문제 티어 필터">
        <TierRangeSlider
          filters={filters}
          updateFilter={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
        />
        <button type="button" onClick={() => setFilters(createDefaultFilters())}>전체 티어</button>
      </section>

      <section className="problem-sets-grid" aria-label="문제집 목록">
        {error && (
          <div className="problem-sets-empty problem-sets-empty--error" role="alert">
            <p>{error}</p>
            <Button
              variant="ghost"
              size="small"
              type="button"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              다시 시도
            </Button>
          </div>
        )}

        {!error && isLoading && (
          <p className="problem-sets-empty" role="status">
            문제집을 불러오는 중입니다.
          </p>
        )}

        {!error && !isLoading && problemSets.length === 0 && (
          <p className="problem-sets-empty">{catalog.length ? "선택한 티어에 해당하는 문제가 없습니다." : "아직 등록된 문제집이 없습니다."}</p>
        )}

        {!error &&
          !isLoading &&
          problemSets.map((problemSet) => (
            <article className="problem-set-card" key={problemSet.id}>
              <div className="problem-set-card__head">
                <div>
                  <span>{problemSet.problems.length.toLocaleString()}문제</span>
                  <h2>{problemSet.title}</h2>
                  {problemSet.isCustom && <em>사용자 문제집</em>}
                </div>
                <strong>{problemSet.progress}%</strong>
              </div>

              {problemSet.description && <p>{problemSet.description}</p>}

              <div className="problem-set-progress" aria-hidden="true">
                <span style={{ width: `${problemSet.progress}%` }} />
              </div>

              <div className="problem-set-card__meta">
                <span>{problemSet.solvedCount}개 해결</span>
                <span>{problemSet.problems.length - problemSet.solvedCount}개 남음</span>
              </div>

              <div className="problem-set-problems">
                {problemSet.problems.length === 0 && (
                  <p className="problem-set-problems__empty">
                    아직 이 문제집에 들어간 문제가 없습니다.
                  </p>
                )}
                {problemSet.problems.slice(0, 4).map((problem) => (
                  <Link to={`/problems/${problem.id}`} key={problem.id}>
                    <span>#{problem.id}</span>
                    <strong>{problem.title}</strong>
                    <TierBadge tier={problem.tier} />
                  </Link>
                ))}
              </div>

              <Link
                to={`/problems?set=${encodeURIComponent(problemSet.id)}&${range}`}
                className="problem-set-card__action"
              >
                문제 목록에서 이어보기
              </Link>
            </article>
          ))}
      </section>
    </main>
  );
}

export default ProblemSetsPage;
