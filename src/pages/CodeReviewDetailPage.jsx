import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getCurrentUserId } from "../api/AuthApi";
import {
  applyLineComment,
  closeReviewRequest,
  createComment,
  createLineComment,
  createReply,
  deleteComment,
  deleteLineComment,
  deleteReply,
  getComments,
  getLineComments,
  getReviewRequest,
  updateComment,
  updateLineComment,
  updateReply,
} from "../api/CodeReviewApi";
import { getLanguageLabel } from "../api/JudgeApi";
import AppliedSuggestion from "../components/codeReview/AppliedSuggestion";
import CommentCard from "../components/codeReview/CommentCard";
import CommentForm from "../components/codeReview/CommentForm";
import LineCommentForm from "../components/codeReview/LineCommentForm";
import Button from "../components/common/Button";
import { renderHighlightedCode } from "../components/common/highlightCode";
import { isMine } from "../utils/isMine";
import "./CodeReviewPage.css";

const NOT_FOUND_CODES = ["R001"];

function redirectIfExpired(error, navigate, id) {
  if (error.status !== 401) {
    return false;
  }

  navigate("/login", {
    replace: true,
    state: { from: `/code-review/${id}`, message: "로그인이 만료되었습니다. 다시 로그인해주세요." },
  });
  return true;
}

function CodeReviewDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUserId = getCurrentUserId();
  const [review, setReview] = useState(null);
  const [lineComments, setLineComments] = useState([]);
  const [comments, setComments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  // 404가 아닌 불러오기 실패(네트워크, 서버 오류)는 다시 시도할 수 있게 따로 둔다
  const [loadError, setLoadError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  // 화면 위쪽에 고정해서 보여줄 알림. type은 "error" 또는 "info"
  const [notice, setNotice] = useState(null);
  const [activeLine, setActiveLine] = useState(null);
  const [lineFormKey, setLineFormKey] = useState(0);
  const [applied, setApplied] = useState(null);
  const [stdin, setStdin] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const [applyingId, setApplyingId] = useState(null);

  const isClosed = Boolean(review?.closed);
  const isRequester = review ? isMine({ authorId: review.requesterId }, currentUserId) : false;

  function showError(text) {
    setNotice({ type: "error", text });
  }

  function showInfo(text) {
    setNotice({ type: "info", text });
  }

  function handleError(error) {
    if (!redirectIfExpired(error, navigate, id)) {
      showError(error.message);
    }
  }

  async function loadThreads() {
    const [nextLineComments, nextComments] = await Promise.all([
      getLineComments(id),
      getComments(id, { size: 100 }),
    ]);

    setLineComments(nextLineComments);
    setComments(nextComments.content);
  }

  useEffect(() => {
    let ignore = false;

    async function fetchReview() {
      setIsLoading(true);
      setNotFound(false);
      setLoadError("");
      setApplied(null);

      try {
        const nextReview = await getReviewRequest(id);
        const [nextLineComments, nextComments] = await Promise.all([
          getLineComments(id),
          getComments(id, { size: 100 }),
        ]);

        if (ignore) {
          return;
        }

        setReview(nextReview);
        setLineComments(nextLineComments);
        setComments(nextComments.content);
      } catch (error) {
        if (ignore) {
          return;
        }

        if (error.status === 404 || NOT_FOUND_CODES.includes(error.code)) {
          setNotFound(true);
        } else if (!redirectIfExpired(error, navigate, id)) {
          setLoadError(error.message || "코드 리뷰를 불러오지 못했습니다.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchReview();

    return () => {
      ignore = true;
    };
  }, [id, navigate, reloadCount]);

  const codeLines = useMemo(() => {
    const lines = String(review?.code ?? "").split("\n");

    // 서버는 마지막 줄바꿈 뒤의 빈 줄을 세지 않는다
    if (lines.length > 1 && lines[lines.length - 1] === "") {
      lines.pop();
    }

    return lines;
  }, [review]);

  const commentsByLine = useMemo(() => {
    return lineComments.reduce((groups, item) => {
      groups.set(item.lineNumber, [...(groups.get(item.lineNumber) ?? []), item]);
      return groups;
    }, new Map());
  }, [lineComments]);

  // 모든 변경은 같은 형태로 실행하고 성공하면 목록을 다시 불러온다
  async function mutate(action) {
    setNotice(null);

    try {
      await action();
      await loadThreads();
      return true;
    } catch (error) {
      handleError(error);
      return false;
    }
  }

  function openLineComment(lineNumber) {
    if (isClosed) {
      showInfo("닫힌 리뷰에는 새 코멘트를 추가할 수 없습니다.");
      return;
    }

    if (isRequester) {
      showInfo("요청자는 코멘트를 작성할 수 없습니다. 답글로 이야기를 이어가세요.");
      return;
    }

    setActiveLine(lineNumber);
    setLineFormKey((key) => key + 1);
    setNotice(null);
  }

  function closeLineComment() {
    setActiveLine(null);
  }

  async function handleClose() {
    if (!window.confirm("리뷰를 닫으면 다시 열 수 없습니다. 닫을까요?")) {
      return;
    }

    setNotice(null);
    setIsClosing(true);

    try {
      await closeReviewRequest(id);
      setReview({ ...review, closed: true });
      closeLineComment();
      showInfo("리뷰를 닫았습니다.");
    } catch (error) {
      handleError(error);
    } finally {
      setIsClosing(false);
    }
  }

  async function handleApply(commentId) {
    if (applyingId) {
      return;
    }

    setNotice(null);
    setApplyingId(commentId);

    try {
      const code = await applyLineComment(id, commentId);
      setApplied((previous) => ({ code, key: (previous?.key ?? 0) + 1 }));
    } catch (error) {
      handleError(error);
    } finally {
      setApplyingId(null);
    }
  }

  function renderThread(isLine, items, kind) {
    return items.map((item) => (
      <CommentCard
        key={item.id}
        item={item}
        requestId={id}
        onMutate={mutate}
        isLine={isLine}
        isRequester={isRequester}
        isClosed={isClosed}
        currentUserId={currentUserId}
        onUpdate={(commentId, value) =>
          mutate(() =>
            isLine ? updateLineComment(id, commentId, value) : updateComment(id, commentId, value),
          )
        }
        onDelete={(commentId) =>
          mutate(() => (isLine ? deleteLineComment(id, commentId) : deleteComment(id, commentId)))
        }
        onReply={(commentId, content) => mutate(() => createReply(id, kind, commentId, content))}
        onReplyUpdate={(replyId, content) => mutate(() => updateReply(id, replyId, content))}
        onReplyDelete={(replyId) => mutate(() => deleteReply(id, replyId))}
        onApply={handleApply}
        isApplying={applyingId === item.id}
      />
    ));
  }

  if (isLoading) {
    return <main className="code-review-state">코드 리뷰를 불러오는 중입니다.</main>;
  }

  if (notFound) {
    return (
      <main className="code-review-page">
        <section className="code-review-create-shell code-review-create-shell--empty">
          <div className="code-review-empty-card">
            <h1>코드 리뷰를 찾을 수 없습니다</h1>
            <p>삭제되었거나 볼 수 없는 리뷰입니다.</p>
            <div className="code-review-empty-card__actions">
              <Link to="/code-review" className="code-review-empty-card__primary">
                코드 리뷰 목록으로
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  // 404가 아닌 실패는 다시 시도할 수 있게 한다
  if (!review) {
    return (
      <main className="code-review-page">
        <section className="code-review-create-shell code-review-create-shell--empty">
          <div className="code-review-empty-card">
            <h1>코드 리뷰를 불러오지 못했습니다</h1>
            <p role="alert">{loadError || "잠시 후 다시 시도해 주세요."}</p>
            <div className="code-review-empty-card__actions">
              <Button type="button" size="small" onClick={() => setReloadCount(reloadCount + 1)}>
                다시 시도
              </Button>
              <Link to="/code-review">코드 리뷰 목록으로</Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const highlightLanguage = review.language === "PYTHON" ? "python" : "javascript";

  return (
    <main className="code-review-detail-page review-diff-page">
      <header className="review-diff-header">
        <div className="review-diff-header__left">
          <Link to="/code-review" className="review-diff-header__back" aria-label="코드 리뷰 목록으로">
            ‹
          </Link>
          <div>
            <p>
              #{review.problemId} · {review.requester}
            </p>
            <h1>{review.problemTitle}</h1>
          </div>
        </div>

        <div className="review-diff-header__actions">
          <span className={`review-status-pill ${isClosed ? "review-status-pill--closed" : ""}`.trim()}>
            {isClosed ? "닫힘" : "열림"}
          </span>
          {isRequester && !isClosed && (
            <Button type="button" variant="pearl" size="small" loading={isClosing} onClick={handleClose}>
              리뷰 닫기
            </Button>
          )}
        </div>
      </header>

      {notice && (
        <div
          className={`review-notice review-notice--${notice.type}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          <span>{notice.text}</span>
          <button type="button" aria-label="알림 닫기" onClick={() => setNotice(null)}>
            ×
          </button>
        </div>
      )}

      {isClosed && (
        <section className="review-closed-banner" aria-label="닫힌 코드 리뷰">
          <strong>닫힌 코드 리뷰입니다.</strong>
          <span>내용은 읽을 수 있지만 코멘트, 댓글, 답글 작성과 수정은 제한됩니다.</span>
        </section>
      )}

      <section className="review-diff-shell">
        <article className="review-diff-file">
          <div className="review-diff-file__bar">
            <div className="review-diff-file__path">
              <strong>제출 코드</strong>
            </div>
            <div className="review-diff-file__meta">
              <span>{getLanguageLabel(review.language)}</span>
            </div>
          </div>

          <div className="review-diff-code" role="table" aria-label="코드 리뷰 라인">
            {codeLines.map((codeLine, index) => {
              const lineNumber = index + 1;
              const lineItems = commentsByLine.get(lineNumber) ?? [];

              return (
                <div
                  className={`review-diff-line-block ${activeLine === lineNumber ? "is-active" : ""}`.trim()}
                  key={lineNumber}
                >
                  <div
                    className={`review-diff-code-line ${
                      isClosed || isRequester ? "review-diff-code-line--readonly" : ""
                    }`.trim()}
                    role="row"
                    onClick={() => openLineComment(lineNumber)}
                  >
                    <button
                      type="button"
                      className="review-line-add-button"
                      aria-label={`${lineNumber}번째 줄에 코멘트 추가`}
                      disabled={isClosed || isRequester}
                      onClick={(event) => {
                        event.stopPropagation();
                        openLineComment(lineNumber);
                      }}
                    >
                      +
                    </button>
                    <span className="review-line-number" role="cell">
                      {lineNumber}
                    </span>
                    <span className="review-line-marker" role="cell">
                      +
                    </span>
                    <code role="cell">{renderHighlightedCode(codeLine || " ", highlightLanguage)}</code>
                  </div>

                  {activeLine === lineNumber && (
                    <LineCommentForm
                      key={lineFormKey}
                      lineNumber={lineNumber}
                      onSubmit={(values) => mutate(() => createLineComment(id, values))}
                      onCancel={closeLineComment}
                    />
                  )}

                  {lineItems.length > 0 && (
                    <section className="review-line-comment-thread">
                      <strong>
                        R{lineNumber} 줄 코멘트 {lineItems.length}개
                      </strong>
                      {renderThread(true, lineItems, "line-comments")}
                    </section>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {applied && (
        <AppliedSuggestion
          key={applied.key}
          review={review}
          code={applied.code}
          stdin={stdin}
          onChangeStdin={setStdin}
          onClose={() => setApplied(null)}
          onRunStart={() => setNotice(null)}
          onError={handleError}
        />
      )}

      <section className="review-suggestion-section review-suggestion-section--full">
        <div className="review-section-heading">
          <div>
            <p>댓글</p>
            <h2>전체 댓글</h2>
          </div>
        </div>

        {comments.length === 0 && <p className="code-review-empty">아직 댓글이 없습니다.</p>}
        {renderThread(false, comments, "comments")}

        {!isClosed && !isRequester && (
          <CommentForm onSubmit={(content) => mutate(() => createComment(id, content))} />
        )}

      </section>
    </main>
  );
}

export default CodeReviewDetailPage;
