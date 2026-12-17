import { useState } from "react";
import Button from "../common/Button";
import MarkdownPreview from "../community/MarkdownPreview";

function LineCommentForm({ lineNumber, onSubmit, onCancel }) {
  const [content, setContent] = useState("");
  const [suggestedCode, setSuggestedCode] = useState("");
  const [viewMode, setViewMode] = useState("editor");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    setIsSaving(true);
    const saved = await onSubmit({ lineNumber, content, suggestedCode });
    setIsSaving(false);

    if (saved) {
      onCancel();
    }
  }

  return (
    <form className="review-inline-comment-form" onSubmit={handleSubmit}>
      <div className="review-inline-comment-form__title">
        <strong>R{lineNumber} 줄에 코멘트 추가</strong>
      </div>
      <div className="review-inline-tabs">
        <button
          type="button"
          className={viewMode === "editor" ? "is-active" : ""}
          onClick={() => setViewMode("editor")}
        >
          작성
        </button>
        <button
          type="button"
          className={viewMode === "preview" ? "is-active" : ""}
          onClick={() => setViewMode("preview")}
        >
          미리보기
        </button>
      </div>
      {viewMode === "editor" ? (
        <>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="마크다운으로 코멘트를 입력하세요"
            aria-label={`${lineNumber}번째 줄 코멘트 내용`}
            autoFocus
          />
          <textarea
            value={suggestedCode}
            onChange={(event) => setSuggestedCode(event.target.value)}
            placeholder="이 줄을 대체할 제안 코드 (선택)"
            aria-label="제안 코드 (선택)"
          />
        </>
      ) : (
        <div className="review-inline-markdown-preview">
          <MarkdownPreview markdown={content} />
        </div>
      )}
      <div className="review-inline-comment-form__footer">
        <div>
          <Button type="button" variant="pearl" size="small" disabled={isSaving} onClick={onCancel}>
            취소
          </Button>
          <Button type="submit" size="small" loading={isSaving} disabled={!content.trim()}>
            코멘트
          </Button>
        </div>
      </div>
    </form>
  );
}

export default LineCommentForm;
