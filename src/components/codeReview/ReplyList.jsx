import { useState } from "react";
import { isMine } from "../../utils/isMine";
import Button from "../common/Button";
import MarkdownPreview from "../community/MarkdownPreview";
import ReplyReactions from "../ReplyReactions";

// 답글 목록: 쓴 사람만 수정·삭제하고 닫힌 요청에서는 모두 읽기 전용이다
function ReplyList({ replies, currentUserId, disabled, onUpdate, onDelete, requestId, onMutate, parentAuthorId }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  // 요청이 끝나기 전까지 같은 답글의 버튼을 다시 누르지 못하게 한다
  const [busyId, setBusyId] = useState(null);

  async function saveReply(replyId) {
    setBusyId(replyId);
    const saved = await onUpdate(replyId, draft);
    setBusyId(null);

    if (saved) {
      setEditingId(null);
    }
  }

  async function removeReply(replyId) {
    setBusyId(replyId);
    await onDelete(replyId);
    setBusyId(null);
  }

  return replies.map((reply) => (
    <div className="review-line-comment__reply" key={reply.id}>
      <strong>{reply.author}</strong>
      <ReplyReactions parentAuthorId={parentAuthorId} requestId={requestId} reply={reply} currentUserId={currentUserId} closed={disabled} onMutate={onMutate} />
      {editingId === reply.id ? (
        <>
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="답글 수정 내용"
          />
          <div>
            <Button
              type="button"
              size="small"
              loading={busyId === reply.id}
              disabled={!draft.trim()}
              onClick={() => saveReply(reply.id)}
            >
              저장
            </Button>
            <Button
              type="button"
              variant="pearl"
              size="small"
              disabled={busyId === reply.id}
              onClick={() => setEditingId(null)}
            >
              취소
            </Button>
          </div>
        </>
      ) : (
        <>
          <MarkdownPreview markdown={reply.content} />
          {isMine(reply, currentUserId) && !disabled && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setEditingId(reply.id);
                  setDraft(reply.content);
                }}
              >
                수정
              </button>
              <button
                type="button"
                disabled={busyId === reply.id}
                onClick={() => removeReply(reply.id)}
              >
                삭제
              </button>
            </div>
          )}
        </>
      )}
    </div>
  ));
}

export default ReplyList;
