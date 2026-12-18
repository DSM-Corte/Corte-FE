import { isAdmin } from "../api/AuthApi";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { getCurrentUserId } from "../api/AuthApi";
import {
  BOARD_POST_TYPES,
  createBoardPost,
  getBoardPostById,
  updateBoardPost,
} from "../api/BoardApi";
import { getProblemList } from "../api/ProblemApi";
import Button from "../components/common/Button";
import CodeRunModal from "../components/community/CodeRunModal";
import MarkdownPreview from "../components/community/MarkdownPreview";
import MarkdownToolbar from "../components/community/MarkdownToolbar";
import "./CommunityPostDetailPage.css";
import "./CommunityWritePage.css";

const IMAGE_UPLOAD_MAX_BYTES = 3 * 1024 * 1024;

const starterMarkdown = `# CORTE 풀이 기록

문제를 풀면서 접근 방식, 막혔던 부분, 개선할 수 있는 부분을 정리해 보세요.

## 접근 방식

- 핵심 아이디어:
- 시간 복잡도:
- 다시 확인할 부분:

## 실행 가능한 코드

\`\`\`python
def greet(name):
    return f"Hello, {name}! Welcome to CORTE."

print(greet("Developer"))
\`\`\`

코드블록의 언어가 \`python\`, \`py\`, \`javascript\`, \`js\`이면 미리보기에서 실행할 수 있습니다.
`;

function getInsertion(type, selectedText) {
  const text = selectedText || "";

  const insertionMap = {
    h1: {
      value: `# ${text || "큰 제목"}`,
      selectStart: 2,
      selectLength: text ? 0 : 4,
    },
    h2: {
      value: `## ${text || "중간 제목"}`,
      selectStart: 3,
      selectLength: text ? 0 : 5,
    },
    h3: {
      value: `### ${text || "작은 제목"}`,
      selectStart: 4,
      selectLength: text ? 0 : 5,
    },
    bold: {
      value: `**${text || "굵은 글자"}**`,
      selectStart: 2,
      selectLength: text ? 0 : 5,
    },
    italic: {
      value: `*${text || "기울임 글자"}*`,
      selectStart: 1,
      selectLength: text ? 0 : 6,
    },
    divider: {
      value: "\n\n---\n\n",
      selectStart: 5,
      selectLength: 0,
    },
    link: {
      value: `[${text || "링크 텍스트"}](https://example.com)`,
      selectStart: 1,
      selectLength: text ? 0 : 6,
    },
    image: {
      value: `![${text || "이미지 설명"}](https://example.com/image.png)`,
      selectStart: 2,
      selectLength: text ? 0 : 6,
    },
    code: {
      value: `\n\n\`\`\`javascript\n${text || "console.log(\"Hello CORTE\");"}\n\`\`\`\n\n`,
      selectStart: 16,
      selectLength: text ? 0 : 27,
    },
    list: {
      value: text
        ? text
            .split("\n")
            .map((line) => `- ${line}`)
            .join("\n")
        : "- 첫 번째 항목\n- 두 번째 항목",
      selectStart: 2,
      selectLength: text ? 0 : 6,
    },
    quote: {
      value: text
        ? text
            .split("\n")
            .map((line) => `> ${line}`)
            .join("\n")
        : "> 인용문을 작성하세요.",
      selectStart: 2,
      selectLength: text ? 0 : 9,
    },
  };

  return insertionMap[type] ?? { value: text, selectStart: 0, selectLength: 0 };
}

// 본문의 이미지 data URL은 아주 길어서 편집창에는 "image:번호"만 보여준다
// 실제 data URL은 imageUrls에 번호별로 두고, 미리보기와 저장할 때만 되돌린다
function collapseImages(text, imageUrls) {
  const nextImageUrls = { ...imageUrls };
  let nextId = Object.keys(nextImageUrls).length + 1;

  const nextText = text.replace(/\]\((data:image\/[^)\s]+)\)/g, (match, dataUrl) => {
    const id = String(nextId);
    nextId += 1;
    nextImageUrls[id] = dataUrl;
    return `](image:${id})`;
  });

  return { text: nextText, imageUrls: nextImageUrls };
}

function expandImages(text, imageUrls) {
  return text.replace(/\]\(image:(\d+)\)/g, (match, id) => {
    if (imageUrls[id]) {
      return `](${imageUrls[id]})`;
    }

    // 모르는 번호는 그대로 둔다
    return match;
  });
}

const EDIT_ERROR_MESSAGES = {
  B001: "게시글을 찾을 수 없습니다.",
  B002: "게시글 작성자만 수정할 수 있습니다.",
};

function CommunityWritePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: editingPostId } = useParams();
  const isEditing = Boolean(editingPostId);
  const textareaRef = useRef(null);
  const imageInputRef = useRef(null);
  const leaveLinkRef = useRef(null);
  const historyRef = useRef({
    past: [],
    future: [],
  });
  const [title, setTitle] = useState(isEditing ? "" : "코드 리뷰 게시글 작성");
  const [postType, setPostType] = useState("general");
  const [relatedProblemId, setRelatedProblemId] = useState("");
  const [relatedProblem, setRelatedProblem] = useState(null);
  const [problemKeyword, setProblemKeyword] = useState("");
  const [problemResults, setProblemResults] = useState([]);
  const [isSearchingProblems, setIsSearchingProblems] = useState(false);
  const [markdown, setMarkdown] = useState(isEditing ? "" : starterMarkdown);
  const [imageUrls, setImageUrls] = useState({});
  const [isReadingImages, setIsReadingImages] = useState(false);
  // 처음 불러온 제목과 본문. 이것과 다르면 저장하지 않은 변경이 있다고 본다
  const [savedDraft, setSavedDraft] = useState({
    title: isEditing ? "" : "코드 리뷰 게시글 작성",
    markdown: isEditing ? "" : starterMarkdown,
  });
  const [leavePath, setLeavePath] = useState("");
  // type은 "success" 또는 "error"
  const [message, setMessage] = useState({ text: "", type: "" });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingPost, setIsLoadingPost] = useState(isEditing);
  const [loadError, setLoadError] = useState("");
  const [activeSnippet, setActiveSnippet] = useState(null);
  const isProblemPostType = postType === "problem";
  const canWrite = isEditing || !isProblemPostType || Boolean(relatedProblemId);
  const searchKeyword = problemKeyword.trim();
  const hasUnsavedChanges =
    title !== savedDraft.title || markdown !== savedDraft.markdown;

  useEffect(() => {
    if (!editingPostId) {
      return;
    }

    let ignore = false;

    async function fetchPost() {
      setIsLoadingPost(true);
      setLoadError("");

      try {
        const post = await getBoardPostById(editingPostId);

        if (ignore) {
          return;
        }

        if (!post) {
          setLoadError("게시글을 찾을 수 없습니다.");
        } else if (
          post.authorId !== undefined &&
          String(post.authorId) !== String(getCurrentUserId())
        ) {
          setLoadError("게시글 작성자만 수정할 수 있습니다.");
        } else {
          const collapsed = collapseImages(post.markdown, {});

          setTitle(post.title);
          setMarkdown(collapsed.text);
          setImageUrls(collapsed.imageUrls);
          setSavedDraft({ title: post.title, markdown: collapsed.text });
        }
      } catch {
        if (!ignore) {
          setLoadError("게시글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        }
      } finally {
        if (!ignore) {
          setIsLoadingPost(false);
        }
      }
    }

    fetchPost();

    return () => {
      ignore = true;
    };
  }, [editingPostId]);

  // 저장하지 않은 변경이 있으면 화면을 떠나기 전에 묻는다
  useEffect(() => {
    if (!hasUnsavedChanges) {
      return;
    }

    // 새로고침, 탭 닫기는 브라우저 기본 확인창을 띄운다
    function handleBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }

    // 사이트 안 링크를 누르면 이동을 멈추고 확인창을 띄운다
    function handleDocumentClick(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = event.target.closest("a[href]");

      if (!link || link.target === "_blank") {
        return;
      }

      const url = new URL(link.href);

      // 다른 사이트로 가는 링크는 beforeunload가 막는다
      if (url.origin !== window.location.origin) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      leaveLinkRef.current = link;
      setLeavePath(url.pathname + url.search + url.hash);
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("click", handleDocumentClick, true);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [hasUnsavedChanges]);

  // 확인창이 떠 있으면 포커스가 어디 있든 Esc로 닫는다
  useEffect(() => {
    if (!leavePath) {
      return;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setLeavePath("");
        leaveLinkRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [leavePath]);

  useEffect(() => {
    if (isEditing || !isProblemPostType || relatedProblem) {
      return;
    }

    let ignore = false;

    async function fetchProblemResults() {
      setIsSearchingProblems(true);

      const nextProblemResults = await getProblemList({
        keyword: searchKeyword,
        pageSize: 5,
        page: 1,
        sortKey: "id",
        sortDirection: searchKeyword ? "asc" : "desc",
      });

      if (!ignore) {
        setProblemResults(nextProblemResults.items);
        setIsSearchingProblems(false);
      }
    }

    fetchProblemResults();

    return () => {
      ignore = true;
    };
  }, [isEditing, isProblemPostType, relatedProblem, searchKeyword]);

  function readImageAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.addEventListener("load", () => {
        resolve(String(reader.result ?? ""));
      });
      reader.addEventListener("error", () => {
        reject(new Error("이미지를 불러오지 못했습니다."));
      });
      reader.readAsDataURL(file);
    });
  }

  function focusEditor(selectionStart, selectionEnd = selectionStart) {
    window.requestAnimationFrame(() => {
      const textarea = textareaRef.current;

      if (!textarea) {
        return;
      }

      textarea.focus();
      textarea.setSelectionRange(selectionStart, selectionEnd);
    });
  }

  function getCurrentEditorSnapshot() {
    const textarea = textareaRef.current;

    return {
      value: markdown,
      selectionStart: textarea?.selectionStart ?? markdown.length,
      selectionEnd: textarea?.selectionEnd ?? markdown.length,
    };
  }

  function pushEditorHistory(snapshot = getCurrentEditorSnapshot()) {
    historyRef.current.past = [...historyRef.current.past, snapshot].slice(-80);
    historyRef.current.future = [];
  }

  function restoreEditorSnapshot(snapshot) {
    setMarkdown(snapshot.value);
    focusEditor(snapshot.selectionStart, snapshot.selectionEnd);
  }

  function handleMarkdownChange(event) {
    const nextMarkdown = event.target.value;

    if (nextMarkdown === markdown) {
      return;
    }

    pushEditorHistory({
      value: markdown,
      selectionStart: Math.min(event.target.selectionStart, markdown.length),
      selectionEnd: Math.min(event.target.selectionEnd, markdown.length),
    });
    setMarkdown(nextMarkdown);
  }

  function undoMarkdown() {
    const previousSnapshot = historyRef.current.past.at(-1);

    if (!previousSnapshot) {
      return;
    }

    historyRef.current.past = historyRef.current.past.slice(0, -1);
    historyRef.current.future = [
      getCurrentEditorSnapshot(),
      ...historyRef.current.future,
    ].slice(0, 80);
    restoreEditorSnapshot(previousSnapshot);
  }

  function redoMarkdown() {
    const nextSnapshot = historyRef.current.future[0];

    if (!nextSnapshot) {
      return;
    }

    historyRef.current.future = historyRef.current.future.slice(1);
    historyRef.current.past = [
      ...historyRef.current.past,
      getCurrentEditorSnapshot(),
    ].slice(-80);
    restoreEditorSnapshot(nextSnapshot);
  }

  function handleMarkdownKeyDown(event) {
    const isUndo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z";
    const isRedo =
      (event.ctrlKey || event.metaKey) &&
      (event.key.toLowerCase() === "y" ||
        (event.shiftKey && event.key.toLowerCase() === "z"));

    if (isRedo) {
      event.preventDefault();
      redoMarkdown();
      return;
    }

    if (isUndo) {
      event.preventDefault();
      undoMarkdown();
    }
  }

  function handleInsert(type) {
    const textarea = textareaRef.current;

    if (!textarea) {
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = markdown.slice(start, end);
    const insertion = getInsertion(type, selectedText);
    const nextMarkdown =
      markdown.slice(0, start) + insertion.value + markdown.slice(end);
    const nextSelectionStart = start + insertion.selectStart;
    const nextSelectionEnd = nextSelectionStart + insertion.selectLength;

    pushEditorHistory({
      value: markdown,
      selectionStart: start,
      selectionEnd: end,
    });
    setMarkdown(nextMarkdown);
    focusEditor(nextSelectionStart, nextSelectionEnd);
  }

  function insertMarkdownAtCursor(value) {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? markdown.length;
    const end = textarea?.selectionEnd ?? markdown.length;
    const nextMarkdown = markdown.slice(0, start) + value + markdown.slice(end);
    const nextSelection = start + value.length;

    pushEditorHistory({
      value: markdown,
      selectionStart: start,
      selectionEnd: end,
    });
    setMarkdown(nextMarkdown);
    focusEditor(nextSelection);
  }

  function handleUploadImageClick() {
    imageInputRef.current?.click();
  }

  function handlePostTypeChange(event) {
    const nextPostType = event.target.value;

    setPostType(nextPostType);

    if (nextPostType !== "problem") {
      setRelatedProblemId("");
      setRelatedProblem(null);
      setProblemKeyword("");
    }
  }

  function handleProblemKeywordChange(event) {
    setProblemKeyword(event.target.value);
  }

  function handleSelectProblem(problem) {
    setRelatedProblemId(String(problem.id));
    setRelatedProblem(problem);
    setProblemKeyword(`${problem.id}. ${problem.title}`);
  }

  function handleClearRelatedProblem() {
    setRelatedProblemId("");
    setRelatedProblem(null);
    setProblemKeyword("");
  }

  async function handleImageUpload(event) {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) {
      return;
    }

    const invalidFile = files.find((file) => !file.type.startsWith("image/"));

    if (invalidFile) {
      setMessage({ text: "이미지 파일만 업로드할 수 있습니다.", type: "error" });
      event.target.value = "";
      return;
    }

    const oversizedFile = files.find((file) => file.size > IMAGE_UPLOAD_MAX_BYTES);

    if (oversizedFile) {
      setMessage({ text: "이미지는 3MB 이하만 업로드할 수 있습니다.", type: "error" });
      event.target.value = "";
      return;
    }

    setIsReadingImages(true);
    setMessage({ text: "", type: "" });

    try {
      const dataUrls = await Promise.all(files.map(readImageAsDataUrl));
      const nextImageUrls = { ...imageUrls };
      const imageMarkdownList = [];

      // 편집창에는 짧은 번호만 넣고 data URL은 따로 보관한다
      for (let index = 0; index < files.length; index += 1) {
        const id = String(Object.keys(nextImageUrls).length + 1);
        const altText = files[index].name.replace(/\.[^.]+$/, "") || "업로드 이미지";

        nextImageUrls[id] = dataUrls[index];
        imageMarkdownList.push(`![${altText}](image:${id})`);
      }

      setImageUrls(nextImageUrls);
      insertMarkdownAtCursor(`\n\n${imageMarkdownList.join("\n\n")}\n\n`);
      setMessage({ text: `${files.length}개 이미지를 본문에 추가했습니다.`, type: "success" });
    } catch (error) {
      setMessage({ text: error.message, type: "error" });
    } finally {
      setIsReadingImages(false);
      event.target.value = "";
    }
  }

  async function handleSubmit() {
    if (!canWrite || isReadingImages) return;

    setIsSaving(true);
    setMessage({ text: "", type: "" });

    // 저장할 때는 image:번호를 실제 이미지 data URL로 되돌린다
    const fullMarkdown = expandImages(markdown, imageUrls);

    try {
      const post = isEditing
        ? await updateBoardPost(editingPostId, { title, markdown: fullMarkdown })
        : await createBoardPost({
            title,
            markdown: fullMarkdown,
            relatedProblemId: isProblemPostType ? relatedProblemId : "",
            type: postType,
          });
      if (isEditing) {
        navigate(`/community/posts/${post.id}`, { state: location.state });
      } else {
        navigate(`/community?type=${post.type}`);
      }
    } catch (error) {
      setMessage({
        text: (isEditing && EDIT_ERROR_MESSAGES[error.code]) || error.message,
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  function handleStayOnPage() {
    setLeavePath("");
    leaveLinkRef.current?.focus();
  }

  function handleLeavePage() {
    const nextPath = leavePath;

    setLeavePath("");
    navigate(nextPath);
  }

  if (isLoadingPost) {
    return <main className="community-post-state">게시글을 불러오는 중입니다.</main>;
  }

  if (loadError) {
    return (
      <main className="community-post-state">
        <p>{loadError}</p>
        <Link to={isEditing ? `/community/posts/${editingPostId}` : "/community"}>
          돌아가기
        </Link>
      </main>
    );
  }

  return (
    <main className="community-write-page">
      <section className="community-write-hero">
        <p className="community-write-hero__eyebrow">Community Editor</p>
        <h1>{isEditing ? "글 수정" : "글쓰기"}</h1>
        <p>
          마크다운으로 풀이 과정을 남기고, 실행 가능한 코드블록은 미리보기에서
          바로 확인할 수 있습니다.
        </p>
      </section>

      <section className="community-write-shell">
        <label className="community-title-field">
          <span>제목</span>
          <input
            value={title}
            disabled={!canWrite}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="게시글 제목을 입력하세요."
          />
        </label>

        {!isEditing && (
        <div className="community-write-meta-fields">
          <label>
            <span>글 종류</span>
            <select
              value={postType}
              onChange={handlePostTypeChange}
            >
              {BOARD_POST_TYPES.filter((type) => type.key !== "notice" || isAdmin()).map((type) => (
                <option value={type.key} key={type.key}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          {isProblemPostType && (
            <div className="community-related-problem-field">
              <span>관련 문제</span>
              <div className="community-problem-search">
                <div className="community-problem-search__input">
                  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m16 16 4 4" />
                  </svg>
                  <input
                    value={problemKeyword}
                    onChange={handleProblemKeywordChange}
                    placeholder="문제 번호 또는 제목 검색"
                    aria-label="관련 문제 검색"
                  />
                </div>

                {relatedProblem && (
                  <div className="community-selected-problem">
                    <span>
                      #{relatedProblem.id} {relatedProblem.title}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearRelatedProblem}
                      aria-label="관련 문제 제거"
                    >
                      ×
                    </button>
                  </div>
                )}

                {!relatedProblem && (
                  <div className="community-problem-results">
                    {isSearchingProblems ? (
                      <p>문제를 검색하는 중입니다.</p>
                    ) : problemResults.length === 0 ? (
                      <p>검색된 문제가 없습니다.</p>
                    ) : (
                      problemResults.map((problem) => (
                        <button
                          type="button"
                          onClick={() => handleSelectProblem(problem)}
                          key={problem.id}
                        >
                          <strong>
                            {problem.id}. {problem.title}
                          </strong>
                          <small>{problem.tier}</small>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        )}

        {canWrite ? (
          <>
            <MarkdownToolbar
              onInsert={handleInsert}
              onUploadImage={handleUploadImageClick}
              onSubmit={handleSubmit}
              isSaving={isSaving}
              submitLabel={isEditing ? "수정하기" : "작성하기"}
            />

            <input
              ref={imageInputRef}
              className="community-image-input"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              aria-label="이미지 업로드"
            />

            {isReadingImages && (
              <p className="community-write-message" role="status">
                이미지 넣는 중...
              </p>
            )}

            {message.text && (
              <p
                className={`community-write-message ${
                  message.type === "error" ? "community-write-message--error" : ""
                }`.trim()}
                role={message.type === "error" ? "alert" : "status"}
              >
                {message.text}
              </p>
            )}

            <div className="community-editor-grid">
              <section className="community-editor-pane community-editor-pane--write">
                <textarea
                  ref={textareaRef}
                  value={markdown}
                  onChange={handleMarkdownChange}
                  onKeyDown={handleMarkdownKeyDown}
                  readOnly={isReadingImages}
                  spellCheck="false"
                  aria-label="마크다운 본문"
                />
              </section>

              <section className="community-editor-pane community-editor-pane--preview">
                <MarkdownPreview
                  markdown={expandImages(markdown, imageUrls)}
                  onRunSnippet={setActiveSnippet}
                />
              </section>
            </div>
          </>
        ) : (
          <p className="community-write-message">관련 문제를 선택하면 글을 작성할 수 있어요.</p>
        )}
      </section>

      {activeSnippet && (
        <CodeRunModal
          snippet={activeSnippet}
          onClose={() => setActiveSnippet(null)}
        />
      )}

      {leavePath && (
        <div className="community-leave-dialog">
          <div className="community-leave-dialog__backdrop" onClick={handleStayOnPage} />
          <section
            className="community-leave-dialog__panel"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="community-leave-title"
            aria-describedby="community-leave-description"
          >
            <h2 id="community-leave-title">작성 중인 글이 있어요</h2>
            <p id="community-leave-description">
              지금 나가면 저장하지 않은 내용이 사라집니다.
            </p>
            <div className="community-leave-dialog__actions">
              <Button type="button" size="small" variant="ghost" onClick={handleLeavePage}>
                나가기
              </Button>
              <Button type="button" size="small" onClick={handleStayOnPage} autoFocus>
                계속 작성
              </Button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default CommunityWritePage;
