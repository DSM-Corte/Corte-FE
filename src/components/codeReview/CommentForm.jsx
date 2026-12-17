import { useState } from "react";
import Button from "../common/Button";

function CommentForm({ onSubmit }) {
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    setIsSaving(true);
    const saved = await onSubmit(content);
    setIsSaving(false);

    if (saved) {
      setContent("");
    }
  }

  return (
    <form className="review-inline-comment-form" onSubmit={handleSubmit}>
      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="전체적인 리뷰를 마크다운으로 남겨보세요"
        aria-label="전체 댓글 내용"
      />
      <Button type="submit" size="small" loading={isSaving} disabled={!content.trim()}>
        댓글 작성
      </Button>
    </form>
  );
}

export default CommentForm;
