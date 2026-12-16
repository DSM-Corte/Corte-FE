import { useState } from "react";
import { isMine } from "../../utils/isMine";
import Button from "../common/Button";
import MarkdownPreview from "../community/MarkdownPreview";
import ReplyList from "./ReplyList";

// 줄 코멘트·전체 댓글 공통 카드. 줄 코멘트만 suggestedCode와 적용 버튼이 있다
function CommentCard({
  item,
  isLine,
  isRequester,
  isClosed,
  currentUserId,
  onUpdate,
  onDelete,
  onReply,
  onReplyUpdate,
  onReplyDelete,
  requestId,
  onMutate,
  onApply,
  isApplying,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(item.content);
  const [suggestionDraft, setSuggestionDraft] = useState(item.suggestedCode ?? "");
  const [replyDraft, setReplyDraft] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  // 수정 저장·삭제·답글 요청이 진행 중인지. 끝나기 전에는 버튼을 다시 누를 수 없다
  const [busyAction, setBusyAction] = useState("");

  async function saveEdit() {
    setBusyAction("edit");
    const saved = await onUpdate(
      item.id,
      isLine ? { content: draft, suggestedCode: suggestionDraft } : draft,
    );
    setBusyAction("");

    if (saved) {
      setIsEditing(false);
    }
  }

  async function removeItem() {
    setBusyAction("delete");
    await onDelete(item.id);
    setBusyAction("");
  }

  async function submitReply(event) {
    event.preventDefault();

    if (busyAction) {
      return;
    }

    setBusyAction("reply");
    const saved = await onReply(item.id, replyDraft);
    setBusyAction("");

    // 실패하면 입력한 답글을 그대로 둔다
    if (saved) {
      setReplyDraft("");
      setIsReplying(false);
    }
  }

  return (
    <article className="review-line-comment">
      <header className="review-line-comment__header">
        <strong>{item.author}</strong>
        {isMine(item, currentUserId) && !isClosed && !isEditing && (
          <span>
            <button type="button" onClick={() => setIsEditing(true)}>
              수정
            </button>
            <button type="button" disabled={busyAction === "delete"} onClick={removeItem}>
              삭제
            </button>
          </span>
        )}
      </header>

      {isEditing ? (
        <div className="review-line-comment__body">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label={isLine ? "코멘트 수정 내용" : "댓글 수정 내용"}
          />
          {isLine && (
            <textarea
              value={suggestionDraft}
              onChange={(event) => setSuggestionDraft(event.target.value)}
              placeholder="이 줄을 대체할 제안 코드 (선택)"
              aria-label="제안 코드 수정 (선택)"
            />
          )}
          <Button
            type="button"
            size="small"
            loading={busyAction === "edit"}
            disabled={!draft.trim()}
            onClick={saveEdit}
          >
            저장
          </Button>
          <Button
            type="button"
            variant="pearl"
            size="small"
            disabled={busyAction === "edit"}
            onClick={() => setIsEditing(false)}
          >
            취소
          </Button>
        </div>
      ) : (
        <div className="review-line-comment__body">
          <MarkdownPreview markdown={item.content} />
          {isLine && item.suggestedCode && (
            <>
              <pre className="review-line-comment__suggestion">
                <code>{item.suggestedCode}</code>
              </pre>
              {isRequester && (
                <Button
                  type="button"
                  variant="pearl"
                  size="small"
                  loading={isApplying}
                  onClick={() => onApply(item.id)}
                >
                  이 제안 적용해보기
                </Button>
              )}
            </>
          )}
        </div>
      )}

      <ReplyList
        parentAuthorId={item.authorId}
        requestId={requestId}
        onMutate={onMutate}
        replies={item.replies ?? []}
        currentUserId={currentUserId}
        disabled={isClosed}
        onUpdate={onReplyUpdate}
        onDelete={onReplyDelete}
      />

      {!isClosed &&
        (isReplying ? (
          <form onSubmit={submitReply}>
            <textarea
              value={replyDraft}
              onChange={(event) => setReplyDraft(event.target.value)}
              placeholder="답글을 입력하세요"
              aria-label="답글 내용"
              autoFocus
            />
            <Button
              type="submit"
              size="small"
              loading={busyAction === "reply"}
              disabled={!replyDraft.trim()}
            >
              답글
            </Button>
            <Button
              type="button"
              variant="pearl"
              size="small"
              disabled={busyAction === "reply"}
              onClick={() => setIsReplying(false)}
            >
              취소
            </Button>
          </form>
        ) : (
          <button type="button" onClick={() => setIsReplying(true)}>
            답글 달기
          </button>
        ))}
    </article>
  );
}

export default CommentCard;
