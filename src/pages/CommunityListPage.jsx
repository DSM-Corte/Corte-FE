import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { BOARD_POST_TYPES, getBoardPostList } from "../api/BoardApi";
import Button from "../components/common/Button";
import Pagination from "../components/common/Pagination";
import "./CommunityListPage.css";

const sortOptions = [
  { key: "latest", label: "최신순" },
  { key: "oldest", label: "오래된순" },
  { key: "title", label: "제목순" },
];

const problemSortOption = { key: "problem", label: "관련 문제순" };

function formatPostDate(value) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

const PAGE_SIZE = 8;

// 주소에 없거나 잘못된 글 종류는 일반 글로 본다
function getValidPostType(value) {
  for (const type of BOARD_POST_TYPES) {
    if (type.key === value) {
      return value;
    }
  }

  return "general";
}

function CommunityListPage() {
  const location = useLocation();
  // 탭, 검색어, 정렬, 페이지를 주소에 둬서 뒤로 가기로 돌아와도 그대로 보이게 한다
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedProblemId = searchParams.get("problemId") ?? "";
  const hasProblemFilter = Boolean(linkedProblemId);
  const keyword = searchParams.get("keyword") ?? "";
  const postType = getValidPostType(searchParams.get("type"));
  const currentPage = Math.max(Number(searchParams.get("page")) || 1, 1);
  const [keywordInput, setKeywordInput] = useState(keyword);
  const [prevKeyword, setPrevKeyword] = useState(keyword);
  const [pagination, setPagination] = useState({
    items: [],
    totalCount: 0,
    currentPage: 1,
    pageSize: PAGE_SIZE,
    totalPages: 1,
    startIndex: 0,
    endIndex: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const effectivePostType = hasProblemFilter ? "problem" : postType;
  const isProblemPostType = effectivePostType === "problem";
  const currentSortOptions = isProblemPostType
    ? [...sortOptions, problemSortOption]
    : sortOptions;

  // 주소의 정렬값이 지금 탭에서 쓸 수 없으면 최신순으로 본다
  let sortKey = "latest";
  for (const option of currentSortOptions) {
    if (option.key === searchParams.get("sort")) {
      sortKey = option.key;
    }
  }

  // 뒤로 가기 등으로 주소의 검색어가 바뀌면 입력창도 맞춘다
  if (keyword !== prevKeyword) {
    setPrevKeyword(keyword);
    setKeywordInput(keyword);
  }

  // 지금 목록 주소. 상세에서 돌아올 때 쓴다
  const listUrl = location.pathname + location.search;

  useEffect(() => {
    let ignore = false;

    async function fetchPosts() {
      setIsLoading(true);
      setHasError(false);

      try {
        const nextPagination = await getBoardPostList({
          keyword,
          type: effectivePostType,
          problemId: linkedProblemId,
          sortKey,
          page: currentPage,
          pageSize: PAGE_SIZE,
        });

        if (ignore) {
          return;
        }

        // 글이 지워져 지금 페이지가 마지막 페이지보다 뒤가 되면 마지막 페이지로 옮긴다
        if (nextPagination.totalCount > 0 && currentPage > nextPagination.totalPages) {
          const lastPage = nextPagination.totalPages;

          setSearchParams(
            (currentParams) => {
              const nextParams = new URLSearchParams(currentParams);

              if (lastPage > 1) {
                nextParams.set("page", String(lastPage));
              } else {
                nextParams.delete("page");
              }

              return nextParams;
            },
            { replace: true },
          );
          return;
        }

        setPagination(nextPagination);
      } catch {
        if (!ignore) {
          setHasError(true);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchPosts();

    return () => {
      ignore = true;
    };
  }, [
    keyword,
    effectivePostType,
    linkedProblemId,
    sortKey,
    currentPage,
    reloadCount,
    setSearchParams,
  ]);

  // 바꿀 값만 주소에 반영한다. 기본값이면 주소에서 뺀다
  function updateListParams(changes) {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);

        for (const key of Object.keys(changes)) {
          const value = changes[key];

          if (value === "" || value === null) {
            nextParams.delete(key);
          } else {
            nextParams.set(key, String(value));
          }
        }

        return nextParams;
      },
      { replace: true },
    );
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    updateListParams({ keyword: keywordInput.trim(), page: null });
  }

  function handleSearchReset() {
    setKeywordInput("");
    updateListParams({ keyword: null, page: null });
  }

  function handleTypeChange(nextType) {
    if (hasProblemFilter) {
      return;
    }

    let nextSort = sortKey;

    // 관련 문제순은 문제 글 탭에서만 쓴다
    if (nextType !== "problem" && sortKey === "problem") {
      nextSort = "latest";
    }

    updateListParams({
      type: nextType === "general" ? null : nextType,
      sort: nextSort === "latest" ? null : nextSort,
      page: null,
    });
  }

  function handleSortChange(event) {
    const nextSort = event.target.value;

    updateListParams({
      sort: nextSort === "latest" ? null : nextSort,
      page: null,
    });
  }

  function handlePageChange(nextPage) {
    updateListParams({ page: nextPage === 1 ? null : nextPage });
  }

  return (
    <main className="community-list-page">
      <section className="community-list-hero">
        <div>
          <p className="community-list-hero__eyebrow">Community</p>
          <h1>커뮤니티</h1>
          <p>
            풀이 기록과 코드 리뷰 과정을 공유하고, 관련 문제를 기준으로 글을
            찾아볼 수 있습니다.
          </p>
        </div>

        <Link to="/community/write" className="community-write-link">
          글쓰기
        </Link>
      </section>

      <section className="community-list-shell">
        <div className="community-list-controls">
          <form className="community-search" onSubmit={handleSearchSubmit}>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              value={keywordInput}
              aria-label="게시글 검색어"
              onChange={(event) => setKeywordInput(event.target.value)}
              placeholder={
                hasProblemFilter
                  ? "이 문제의 게시글 검색..."
                  : isProblemPostType
                  ? "게시글, 작성자, 문제 검색..."
                  : "게시글 또는 작성자 검색..."
              }
            />
            <Button type="submit" size="small" variant="outline">
              검색
            </Button>
          </form>

          <label className="community-sort">
            <span>정렬</span>
            <span className="community-sort__select">
              <select value={sortKey} onChange={handleSortChange}>
                {currentSortOptions.map((option) => (
                  <option value={option.key} key={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
              <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
                <path d="m7 10 5 5 5-5" />
              </svg>
            </span>
          </label>
        </div>

        {hasProblemFilter ? (
          <div className="community-filter-context">
            <div>
              <span>문제 글</span>
              <strong>#{linkedProblemId} 관련 게시글</strong>
            </div>
            <Link to="/community">전체 커뮤니티 보기</Link>
          </div>
        ) : (
          <div className="community-type-tabs" role="tablist" aria-label="글 종류">
            {BOARD_POST_TYPES.map((type) => (
              <button
                type="button"
                className={type.key === postType ? "is-active" : ""}
                role="tab"
                aria-selected={type.key === postType}
                onClick={() => handleTypeChange(type.key)}
                key={type.key}
              >
                {type.label}
              </button>
            ))}
          </div>
        )}

        <section
          className={`community-table ${
            isProblemPostType ? "community-table--problem" : ""
          }`.trim()}
          aria-label="커뮤니티 글 목록"
        >
          <div className="community-table__row community-table__row--head">
            <span>No.</span>
            <span>제목</span>
            <span>작성자</span>
            <span>일시</span>
            {isProblemPostType && <span>관련 문제</span>}
          </div>

          {isLoading ? (
            <div className="community-table__empty" role="status">
              게시글을 불러오는 중입니다.
            </div>
          ) : hasError ? (
            <div className="community-table__empty community-table__empty--error" role="alert">
              <p>게시글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
              <Button
                type="button"
                size="small"
                variant="outline"
                onClick={() => setReloadCount((count) => count + 1)}
              >
                다시 시도
              </Button>
            </div>
          ) : pagination.items.length === 0 && keyword ? (
            <div className="community-table__empty">
              <p>&apos;{keyword}&apos; 검색 결과가 없습니다.</p>
              <Button type="button" size="small" variant="outline" onClick={handleSearchReset}>
                검색 초기화
              </Button>
            </div>
          ) : pagination.items.length === 0 ? (
            <div className="community-table__empty">표시할 게시글이 없습니다.</div>
          ) : (
            pagination.items.map((post, index) => (
              <Link
                to={`/community/posts/${post.id}`}
                state={{ listUrl }}
                className="community-table__row community-table__row--link"
                key={post.id}
              >
                <span className="community-table__number">
                  {pagination.totalCount -
                    ((pagination.currentPage - 1) * pagination.pageSize + index)}
                </span>
                <span className="community-table__title">
                  <strong>{post.title}</strong>
                  <small>
                    {post.markdown.replace(/\s+/g, " ").trim().slice(0, 74)}
                  </small>
                </span>
                <span className="community-table__author">{post.authorName}</span>
                <span className="community-table__date">
                  {formatPostDate(post.createdAt)}
                </span>
                {isProblemPostType && (
                  <span className="community-table__problem">
                    {post.relatedProblem ? (
                      <>
                        <strong>{post.relatedProblem.title}</strong>
                        <small>#{post.relatedProblem.id}</small>
                      </>
                    ) : (
                      <em>등록 안함</em>
                    )}
                  </span>
                )}
              </Link>
            ))
          )}
        </section>

        <div className="community-pagination">
          <p>
            {pagination.totalCount === 0
              ? "게시글 없음"
              : `${pagination.startIndex}-${pagination.endIndex} / ${pagination.totalCount}`}
          </p>

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
            label="커뮤니티 페이지"
          />
        </div>
      </section>
    </main>
  );
}

export default CommunityListPage;
