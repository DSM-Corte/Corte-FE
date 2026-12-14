import { useEffect, useState } from "react";
import { createAiReview, getAiReview } from "../../api/AiReviewApi";
import { renderHighlightedCode } from "../common/highlightCode";

const ERROR_MESSAGES = {
  I002: "이미 AI 리뷰가 만들어졌습니다. 새로고침해 주세요.",
  I003: "AI 리뷰가 아직 설정되지 않았습니다. 관리자에게 문의해 주세요.",
  I004: "AI 서버 호출에 실패했습니다. 잠시 후 다시 시도해 주세요.",
  I005: "AI 응답을 해석하지 못했습니다. 잠시 후 다시 시도해 주세요.",
};

function getErrorMessage(error) {
  return ERROR_MESSAGES[error.code] ?? error.message;
}

function AiReviewPanel({
  submissionId,
  highlightLanguage,
  activeLine,
  onSelectLine,
  onReviewChange,
}) {
  const [review, setReview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchReview() {
      setIsLoading(true);
      setError("");
      setReview(null);
      onReviewChange?.(null);

      try {
        const nextReview = await getAiReview(submissionId);

        if (!ignore) {
          setReview(nextReview);
          onReviewChange?.(nextReview);
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(getErrorMessage(fetchError));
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
  }, [submissionId, onReviewChange]);

  async function handleCreate() {
    setIsCreating(true);
    setError("");

    try {
      const nextReview = await createAiReview(submissionId);
      setReview(nextReview);
      onReviewChange?.(nextReview);
    } catch (createError) {
      setError(getErrorMessage(createError));
    } finally {
      setIsCreating(false);
    }
  }

  const comments = review?.comments ?? [];

  return (
    <article className="submission-detail__card ai-review">
      <div className="submission-detail__card-head">
        <h3>
          <span className="ai-review__mark" aria-hidden="true">
            ✦
          </span>{" "}
          AI 코드 리뷰
        </h3>
      </div>

      <div className="ai-review__content">
        {isLoading && <p className="ai-review__hint">불러오는 중입니다.</p>}

        {!isLoading && !review && (
          <div className="ai-review__empty">
            <p>AI가 제출한 코드를 읽고 총평, 개선 제안, 줄 코멘트를 남겨 줍니다.</p>
            <button
              type="button"
              className="ai-review__button"
              onClick={handleCreate}
              disabled={isCreating}
            >
              {isCreating ? "AI가 코드를 읽는 중입니다..." : "AI 리뷰 받기"}
            </button>
          </div>
        )}

        {isCreating && (
          <div className="ai-review__skeleton" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}

        {error && (
          <p className="ai-review__error" role="alert">
            {error}
          </p>
        )}

        {review && (
          <>
            <section className="ai-review__box">
              <span className="ai-review__chip">총평</span>
              <p>{review.summary}</p>
            </section>

            {review.suggestion && (
              <section className="ai-review__box">
                <small>개선 제안</small>
                <strong>{review.suggestion.title}</strong>
                <p>{review.suggestion.description}</p>
                {review.suggestion.code && (
                  <pre>
                    {review.suggestion.code.split("\n").map((line, index) => (
                      <div key={index}>{renderHighlightedCode(line || " ", highlightLanguage)}</div>
                    ))}
                  </pre>
                )}
              </section>
            )}

            {comments.length > 0 && (
              <section className="ai-review__comments">
                <small>줄 코멘트</small>
                {comments.map((comment, index) => (
                  <button
                    type="button"
                    key={index}
                    className={activeLine === comment.line ? "is-active" : ""}
                    aria-pressed={activeLine === comment.line}
                    onClick={() => onSelectLine(comment.line)}
                  >
                    <span className="ai-review__chip">{comment.line}행</span>
                    <span>{comment.body}</span>
                  </button>
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </article>
  );
}

export default AiReviewPanel;
