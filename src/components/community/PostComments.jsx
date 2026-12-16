import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getCurrentUserId, isAuthenticated } from "../../api/AuthApi";
import {
  POST_COMMENT_MAX_LENGTH,
  createPostComment,
  deletePostComment,
  getPostComments,
  updatePostComment,
} from "../../api/BoardApi";
import Button from "../common/Button";
import "./PostComments.css";

const COMMENT_ERROR_MESSAGES = {
  B001: "게시글을 찾을 수 없습니다.",
  B003: "댓글을 찾을 수 없습니다.",
  B004: "댓글 작성자만 수정하거나 삭제할 수 있습니다.",
};

function getErrorMessage(error) {
  return COMMENT_ERROR_MESSAGES[error.code] ?? error.message;
}

function formatCommentDate(value) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function PostComments({ postId }) {
  const [comments, setComments] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [nextPage, setNextPage] = useState(null);
  const [status, setStatus] = useState("loading");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [draft, setDraft] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");
  const loggedIn = isAuthenticated();
  const currentUserId = getCurrentUserId();

  useEffect(() => {
    let ignore = false;

    async function fetchFirstPage() {
      setStatus("loading");
      setComments([]);
      setTotalCount(0);
      setNextPage(null);
      setEditing(null);
      setMessage("");

      try {
        const result = await getPostComments(postId);

        if (ignore) {
          return;
        }

        setComments(result.items);
        setTotalCount(result.totalCount);
        setNextPage(result.hasNextPage ? result.page + 1 : null);
        setStatus("success");
      } catch {
        if (!ignore) {
          setStatus("error");
        }
      }
    }

    fetchFirstPage();

    return () => {
      ignore = true;
    };
  }, [postId]);

  async function handleLoadMore() {
    if (isLoadingMore || nextPage === null) {
      return;
    }

    setIsLoadingMore(true);
    setMessage("");

    try {
      const result = await getPostComments(postId, { page: nextPage });

      setComments((current) => [...current, ...result.items]);
      setTotalCount(result.totalCount);
      setNextPage(result.hasNextPage ? result.page + 1 : null);
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setIsLoadingMore(false);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();

    if (isPosting || !draft.trim()) {
      return;
    }

    setIsPosting(true);
    setMessage("");

    try {
      const created = await createPostComment(postId, draft);

      setDraft("");
      setTotalCount((current) => current + 1);

      // 오래된 순이라 아직 못 받은 페이지가 있으면 새 댓글은 그 뒤에 있다
      if (nextPage === null) {
        setComments((current) => [...current, created]);
      } else {
        setMessage("댓글을 등록했습니다. '댓글 더 보기'로 확인할 수 있습니다.");
      }
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setIsPosting(false);
    }
  }

  async function handleUpdate(event) {
    event.preventDefault();

    if (busyId !== null || !editing?.text.trim()) {
      return;
    }

    setBusyId(editing.id);
    setMessage("");

    try {
      const updated = await updatePostComment(postId, editing.id, editing.text);

      setComments((current) =>
        current.map((comment) => (comment.id === updated.id ? updated : comment)),
      );
      setEditing(null);
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(commentId) {
    if (busyId !== null || !window.confirm("이 댓글을 삭제할까요?")) {
      return;
    }

    setBusyId(commentId);
    setMessage("");

    try {
      await deletePostComment(postId, commentId);
    } catch (error) {
      // 이미 지워진 댓글(B003)은 목록에서만 치우면 된다
      if (error.code !== "B003") {
        setMessage(getErrorMessage(error));
        setBusyId(null);
        return;
      }
    }

    setComments((current) => current.filter((comment) => comment.id !== commentId));
    setTotalCount((current) => Math.max(0, current - 1));
    setBusyId(null);
  }

  return (
    <section className="post-comments" aria-labelledby="post-comments-title">
      <h2 id="post-comments-title">댓글 {status === "success" ? totalCount : ""}</h2>

      {loggedIn ? (
        <form className="post-comments__form" onSubmit={handleCreate}>
          <label htmlFor="post-comment-input">댓글 작성</label>
          <textarea
            id="post-comment-input"
            value={draft}
            maxLength={POST_COMMENT_MAX_LENGTH}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="댓글을 입력하세요."
            rows={3}
          />
          <div className="post-comments__form-foot">
            <small>
              {draft.length}/{POST_COMMENT_MAX_LENGTH}
            </small>
            <Button type="submit" size="small" loading={isPosting} disabled={!draft.trim()}>
              등록
            </Button>
          </div>
        </form>
      ) : (
        <p className="post-comments__login">
          <Link
            to="/login"
            state={{
              from: `/community/posts/${postId}`,
              message: "댓글을 작성하려면 먼저 로그인해 주세요.",
            }}
          >
            로그인
          </Link>
          하고 댓글을 남겨보세요.
        </p>
      )}

      {message && (
        <p className="post-comments__message" role="alert">
          {message}
        </p>
      )}

      {status === "loading" && <p className="post-comments__state">댓글을 불러오는 중입니다.</p>}
      {status === "error" && (
        <p className="post-comments__state">댓글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
      )}
      {status === "success" && comments.length === 0 && (
        <p className="post-comments__state">아직 댓글이 없습니다.</p>
      )}

      {comments.length > 0 && (
        <ul className="post-comments__list">
          {comments.map((comment) => {
            const isMine =
              comment.authorId !== undefined &&
              String(comment.authorId) === String(currentUserId) &&
              loggedIn;
            const isEditing = editing?.id === comment.id;
            const isBusy = busyId === comment.id;

            return (
              <li key={comment.id} className="post-comments__item">
                <div className="post-comments__meta">
                  <strong>{comment.authorName}</strong>
                  <span>{formatCommentDate(comment.createdAt)}</span>
                  {comment.updatedAt !== comment.createdAt && <span>수정됨</span>}
                </div>

                {isEditing ? (
                  <form className="post-comments__edit" onSubmit={handleUpdate}>
                    <textarea
                      value={editing.text}
                      maxLength={POST_COMMENT_MAX_LENGTH}
                      onChange={(event) => setEditing({ id: comment.id, text: event.target.value })}
                      aria-label="댓글 수정"
                      rows={3}
                    />
                    <div className="post-comments__actions">
                      <Button
                        type="submit"
                        size="small"
                        loading={isBusy}
                        disabled={!editing.text.trim()}
                      >
                        저장
                      </Button>
                      <button type="button" onClick={() => setEditing(null)} disabled={isBusy}>
                        취소
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="post-comments__content">{comment.content}</p>
                    {isMine && (
                      <div className="post-comments__actions">
                        <button
                          type="button"
                          onClick={() => setEditing({ id: comment.id, text: comment.content })}
                          disabled={busyId !== null}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          className="post-comments__danger"
                          onClick={() => handleDelete(comment.id)}
                          disabled={busyId !== null}
                        >
                          {isBusy ? "삭제 중..." : "삭제"}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {nextPage !== null && (
        <button
          type="button"
          className="post-comments__more"
          onClick={handleLoadMore}
          disabled={isLoadingMore}
        >
          {isLoadingMore ? "불러오는 중..." : "댓글 더 보기"}
        </button>
      )}
    </section>
  );
}

export default PostComments;
