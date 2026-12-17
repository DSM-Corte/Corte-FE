import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  formatSubmittedAt,
  getLanguageLabel,
  getProblem,
  getSubmission,
  getVerdictLabel,
  getVerdictTone,
} from "../api/JudgeApi";
import { renderHighlightedCode } from "../components/common/highlightCode";
import AiReviewPanel from "../components/submissions/AiReviewPanel";
import "./ProblemSubmissionsPage.css";
import "./SubmissionDetailPage.css";

function SubmissionDetailPage() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [problemTitle, setProblemTitle] = useState("");
  const [error, setError] = useState("");
  const [aiReview, setAiReview] = useState(null);
  const [activeLine, setActiveLine] = useState(null);
  const handleAiReviewChange = useCallback((review) => {
    setAiReview(review);
    setActiveLine(review?.comments?.[0]?.line ?? null);
  }, []);

  function handleSelectLine(line) {
    setActiveLine(line);
    document
      .getElementById(`code-line-${line}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  useEffect(() => {
    let ignore = false;

    async function fetchSubmission() {
      setSubmission(null);
      setError("");

      try {
        const nextSubmission = await getSubmission(submissionId);

        if (ignore) {
          return;
        }

        setSubmission(nextSubmission);
        // 제목은 화면 표시용이라 문제 조회가 실패해도 제출 상세는 보여준다
        getProblem(nextSubmission.problemId)
          .then((problem) => !ignore && setProblemTitle(problem.title))
          .catch(() => {});
      } catch (fetchError) {
        if (ignore) {
          return;
        }

        if (fetchError.status === 401) {
          navigate("/login", {
            replace: true,
            state: {
              from: `/submissions/${submissionId}`,
              message: "로그인이 만료되었습니다. 다시 로그인해주세요.",
            },
          });
          return;
        }

        setError(
          [403, 404].includes(fetchError.status)
            ? "제출 기록을 찾을 수 없습니다."
            : fetchError.message,
        );
      }
    }

    fetchSubmission();

    return () => {
      ignore = true;
    };
  }, [submissionId, navigate]);

  const aiCommentsByLine = useMemo(() => {
    const byLine = new Map();

    (aiReview?.comments ?? []).forEach((comment) => {
      byLine.set(comment.line, [...(byLine.get(comment.line) ?? []), comment.body]);
    });

    return byLine;
  }, [aiReview]);

  const codeLines = useMemo(
    () => String(submission?.code ?? "").split("\n"),
    [submission],
  );

  if (error) {
    return (
      <main className="submission-state">
        <p>{error}</p>
        <Link to="/submissions">제출 기록으로 돌아가기</Link>
      </main>
    );
  }

  if (!submission) {
    return <main className="submission-state">제출 상세를 불러오는 중입니다.</main>;
  }

  const title = problemTitle || `문제 ${submission.problemId}`;

  const highlightLanguage =
    { PYTHON: "python", JAVASCRIPT: "javascript" }[submission.language] ?? "clike";

  return (
    <main className="submission-detail">
      <div className="submission-detail__inner">
        <nav className="submission-detail__crumbs" aria-label="현재 위치">
          <Link to="/problems">코딩테스트 연습</Link>
          <span aria-hidden="true">›</span>
          <Link to={`/problems/${submission.problemId}`}>{title}</Link>
          <span aria-hidden="true">›</span>
          <strong aria-current="page">제출 #{submission.id}</strong>
        </nav>

        <header className="submission-detail__header">
          <h1>제출 #{submission.id}</h1>
          <div className="submission-detail__actions">
            <Link to={`/submissions?problemId=${submission.problemId}`}>이 문제의 제출 기록</Link>
            <Link
              to={`/problems/${submission.problemId}/submit?submissionId=${submission.id}`}
              className="submission-detail__edit-link"
            >
              코드 수정하기
            </Link>
          </div>
        </header>

        <div className="submission-detail__meta">
          <h2>{title}</h2>
          <span className={`submission-detail__verdict ${getVerdictTone(submission.verdict)}`}>
            {getVerdictLabel(submission.verdict)}
          </span>
          <span>
            통과 {submission.passedCount}/{submission.totalCount}
          </span>
          <span>실행 시간 {submission.runtimeMs}ms</span>
          <span>{getLanguageLabel(submission.language)}</span>
          <span>{formatSubmittedAt(submission.createdAt)} 제출</span>
        </div>

        <section className="submission-detail__layout">
          <div className="submission-detail__column">
            <article className="submission-detail__card">
              <div className="submission-detail__card-head">
                <h3>제출한 코드</h3>
                <span className="submission-language">
                  {getLanguageLabel(submission.language)}
                </span>
              </div>
              <div className="submission-detail__code">
                <div className="submission-detail__code-scroll" role="table" aria-label="제출 코드">
                  {codeLines.map((line, index) => {
                    const lineNumber = index + 1;
                    const comments = aiCommentsByLine.get(lineNumber) ?? [];

                    return (
                      <Fragment key={lineNumber}>
                        <div
                          id={`code-line-${lineNumber}`}
                          className={`submission-detail__code-line ${
                            activeLine === lineNumber ? "is-active" : ""
                          }`.trim()}
                          role="row"
                        >
                          <span role="cell">{lineNumber}</span>
                          <code role="cell">
                            {renderHighlightedCode(line || " ", highlightLanguage)}
                          </code>
                        </div>
                        {comments.map((body, commentIndex) => (
                          <div className="ai-review__line-comment" role="row" key={commentIndex}>
                            <strong role="cell">✦ AI 코멘트 · {lineNumber}행</strong>
                            <p role="cell">{body}</p>
                          </div>
                        ))}
                      </Fragment>
                    );
                  })}
                </div>
              </div>
            </article>

            {submission.message && (
              <article className="submission-detail__card">
                <div className="submission-detail__card-head">
                  <h3>채점 메시지</h3>
                </div>
                <pre className="submission-detail__message">{submission.message}</pre>
              </article>
            )}
          </div>

          <AiReviewPanel
            submissionId={submissionId}
            highlightLanguage={highlightLanguage}
            activeLine={activeLine}
            onSelectLine={handleSelectLine}
            onReviewChange={handleAiReviewChange}
          />
        </section>
      </div>
    </main>
  );
}

export default SubmissionDetailPage;
