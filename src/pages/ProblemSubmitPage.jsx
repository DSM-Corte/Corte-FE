import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import {
  createExecution,
  createSubmission,
  getProblem,
  getPublicTestCases,
  getStarterCode,
  getSubmission,
  getVerdictLabel,
  judgeLanguageOptions,
  waitForJob,
} from "../api/JudgeApi";
import { getAuthToken } from "../api/AuthApi";
import { getCodeDraft, saveCodeDraft } from "../api/CodeDraftApi";
import CodeEditorPanel from "../components/submissions/CodeEditorPanel";
import RunnerPanel from "../components/submissions/RunnerPanel";
import SubmitResultModal from "../components/submissions/SubmitResultModal";
import "./ProblemSubmitPage.css";

const DEFAULT_LANGUAGE = "PYTHON";

function createTerminalLine(type, text) {
  return { type, text };
}

function createInitialTerminalLines() {
  return [
    createTerminalLine("system", "CORTE runner ready."),
    createTerminalLine(
      "muted",
      "stdin에 입력값을 작성한 뒤 입력 실행을 누르세요. 입력은 실행 전에 한 번에 전달됩니다.",
    ),
  ];
}

function getJobOutput(job) {
  if (job.verdict === "FINISHED") {
    return job.stdout ?? "";
  }

  return job.message || job.stderr || getVerdictLabel(job.verdict);
}

function ProblemSubmitPage({ decor = "none" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sourceSubmissionId = searchParams.get("submissionId");
  const [problem, setProblem] = useState(null);
  const [examples, setExamples] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [code, setCode] = useState(getStarterCode(DEFAULT_LANGUAGE));
  const [message, setMessage] = useState("");
  const [exampleRunResult, setExampleRunResult] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [activeRunView, setActiveRunView] = useState("terminal");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState(createInitialTerminalLines);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draft, setDraft] = useState({ status: "loading" });
  const [draftEdit, setDraftEdit] = useState(null);
  const [saveStatus, setSaveStatus] = useState("");
  const savingDraft = useRef(null);
  const draftRequest = useRef(0);
  const isUnmountedRef = useRef(false);

  const restoreDraft = useCallback(async (problemId, nextLanguage, fallback) => {
    const requestId = ++draftRequest.current;
    const token = getAuthToken();
    setDraft({ status: "loading" });
    setDraftEdit(null);
    setSaveStatus("");

    try {
      await savingDraft.current?.catch(() => {});
      if (requestId !== draftRequest.current) return;
      if (token !== getAuthToken()) throw new Error("Session changed");
      const saved = await getCodeDraft(problemId, nextLanguage);
      if (requestId !== draftRequest.current) return;
      if (token !== getAuthToken()) throw new Error("Session changed");
      setCode(fallback ?? (saved.updatedAt == null ? getStarterCode(nextLanguage) : saved.code));
      setDraft({ status: "ready", problemId, language: nextLanguage, token });
    } catch {
      if (requestId === draftRequest.current) setDraft({ status: "failed", fallback });
    }
  }, []);

  useEffect(() => {
    isUnmountedRef.current = false;

    return () => {
      isUnmountedRef.current = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    async function fetchProblem() {
      setIsLoading(true);
      setLoadError("");
      setDraft({ status: "loading" });
      setDraftEdit(null);
      setSaveStatus("");

      try {
        const [nextProblem, nextExamples, sourceSubmission] = await Promise.all([
          getProblem(id),
          getPublicTestCases(id),
          // 이전 제출을 못 불러와도 문제는 풀 수 있도록 실패를 무시하고 시작 코드를 쓴다
          sourceSubmissionId
            ? getSubmission(sourceSubmissionId).catch(() => null)
            : null,
        ]);

        if (ignore) {
          return;
        }

        setProblem(nextProblem);
        setExamples(nextExamples);
        setTerminalInput(nextExamples[0]?.input ?? "");

        const previous = String(sourceSubmission?.problemId) === String(id)
          ? sourceSubmission
          : null;
        const nextLanguage = previous?.language ?? DEFAULT_LANGUAGE;
        setLanguage(nextLanguage);
        setCode(previous?.code ?? getStarterCode(nextLanguage));
        await restoreDraft(id, nextLanguage, previous?.code);
      } catch (error) {
        if (ignore) {
          return;
        }

        if (error.status === 401) {
          navigate("/login", {
            replace: true,
            state: {
              from: `/problems/${id}/submit`,
              message: "로그인이 만료되었습니다. 다시 로그인해주세요.",
            },
          });
          return;
        }

        setLoadError(
          error.status === 404 ? "문제를 찾을 수 없습니다." : error.message,
        );
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchProblem();

    return () => {
      ignore = true;
      draftRequest.current += 1;
    };
  }, [id, navigate, restoreDraft, sourceSubmissionId]);

  function handleActionError(error) {
    if (error.code === "CANCELLED") {
      return true;
    }

    if (error.status === 401) {
      navigate("/login", {
        state: {
          from: `/problems/${id}/submit`,
          message: "로그인이 만료되었습니다. 다시 로그인해주세요.",
        },
      });
      return true;
    }

    return false;
  }

  function appendTerminalLines(lines) {
    setTerminalLines((currentLines) => [...currentLines, ...lines]);
  }

  function resetTerminal() {
    setTerminalLines(createInitialTerminalLines());
    setMessage("");
  }

  const draftReady = draft.status === "ready" &&
    draft.problemId === id && draft.language === language;

  useEffect(() => {
    if (!draftReady || !draftEdit) return;

    let active = true;
    const timer = window.setTimeout(async () => {
      await savingDraft.current?.catch(() => {});
      if (!active) return;
      if (draft.token !== getAuthToken()) {
        setSaveStatus("다시 로그인한 뒤 임시저장할 수 있습니다.");
        return;
      }

      setSaveStatus("임시저장 중…");
      const request = saveCodeDraft(id, language, draftEdit.code);
      savingDraft.current = request;
      try {
        await request;
        if (active) setSaveStatus("임시저장 완료");
      } catch {
        if (active) setSaveStatus("임시저장 실패");
      } finally {
        if (savingDraft.current === request) savingDraft.current = null;
      }
    }, Math.max(0, draftEdit.at + 2000 - Date.now()));

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [draft, draftEdit, draftReady, id, language]);

  function handleLanguageChange(nextLanguage) {
    setLanguage(nextLanguage);
    setCode(getStarterCode(nextLanguage));
    restoreDraft(id, nextLanguage);
  }

  function handleCodeChange(value) {
    if (!draftReady || value === code) return;
    setCode(value);
    setSaveStatus("저장 대기 중…");
    setDraftEdit({ code: value, at: Date.now() });
  }

  async function runOnce(stdin) {
    const execution = await createExecution({ problemId: id, language, code, stdin });
    return waitForJob("execution", execution.id, {
      isCancelled: () => isUnmountedRef.current,
    });
  }

  async function handleRunInput() {
    // 한 사용자는 실행·제출을 동시에 하나만 할 수 있다 (Ctrl+Enter는 버튼 비활성과 무관하게 호출된다)
    if (isRunning || isSubmitting) {
      return;
    }

    setIsRunning(true);
    setMessage("");
    setActiveRunView("terminal");

    appendTerminalLines([
      createTerminalLine("command", `cotre run --language ${language} --problem ${id}`),
      createTerminalLine("label", "stdin"),
      createTerminalLine("input", terminalInput || "(빈 입력)"),
    ]);

    try {
      const job = await runOnce(terminalInput);
      const lines = [];

      if (job.verdict === "FINISHED") {
        lines.push(createTerminalLine("label", "stdout"));
        lines.push(createTerminalLine("output", job.stdout || "(출력 없음)"));
      }

      if (job.stderr) {
        lines.push(createTerminalLine("label", "stderr"));
        lines.push(createTerminalLine("error", job.stderr));
      }

      if (job.message) {
        lines.push(createTerminalLine("error", job.message));
      }

      lines.push(
        job.verdict === "FINISHED"
          ? createTerminalLine("success", `finished in ${job.runtimeMs}ms`)
          : createTerminalLine("error", getVerdictLabel(job.verdict)),
      );
      appendTerminalLines(lines);
    } catch (error) {
      if (!handleActionError(error)) {
        appendTerminalLines([
          createTerminalLine("error", error.message),
          createTerminalLine("muted", "코드나 입력값을 확인한 뒤 다시 실행하세요."),
        ]);
      }
    } finally {
      setIsRunning(false);
    }
  }

  async function handleRun() {
    setMessage("");
    setActiveRunView("examples");

    if (examples.length === 0) {
      setExampleRunResult(null);
      setMessage("이 문제에는 공개 예제가 없습니다. 터미널에서 직접 입력해 실행해보세요.");
      return;
    }

    setIsRunning(true);

    try {
      const testResults = [];
      // 실행 자체가 실패한 판정(시스템 오류, 컴파일 에러 등). 출력이 달라 틀린 것과 구분해 보여준다
      let failedVerdict = null;

      // 한 사용자는 동시에 하나만 실행할 수 있어 예제를 차례로 실행한다
      for (const [index, example] of examples.entries()) {
        const job = await runOnce(example.input);
        const output = getJobOutput(job);

        testResults.push({
          title: `예제 ${index + 1}`,
          input: example.input,
          expected: example.expectedOutput,
          output,
          passed: job.verdict === "FINISHED" && output === example.expectedOutput,
        });

        // 컴파일 오류처럼 실행 자체가 실패하면 나머지 예제도 같은 결과라 멈춘다
        if (job.verdict !== "FINISHED") {
          failedVerdict = job.verdict;
          break;
        }
      }

      const passedCount = testResults.filter((result) => result.passed).length;
      let verdict = "틀렸습니다";
      if (passedCount === examples.length) {
        verdict = "맞았습니다";
      } else if (failedVerdict) {
        verdict = getVerdictLabel(failedVerdict);
      }

      setExampleRunResult({
        testResults,
        summary: {
          passedCount,
          totalCount: examples.length,
          verdict,
        },
      });
      if (failedVerdict) {
        setMessage(`${verdict}: 예제를 끝까지 실행하지 못했습니다.`);
      } else {
        setMessage(`${passedCount}/${examples.length}개 예제를 통과했습니다.`);
      }
    } catch (error) {
      if (!handleActionError(error)) {
        setExampleRunResult(null);
        setMessage(error.message);
      }
    } finally {
      setIsRunning(false);
    }
  }

  async function handleSubmit() {
    setIsSubmitting(true);
    setMessage("");

    try {
      const created = await createSubmission({ problemId: id, language, code });
      setSubmission(created);
      await waitForJob("submission", created.id, {
        onUpdate: setSubmission,
        isCancelled: () => isUnmountedRef.current,
      });
    } catch (error) {
      setSubmission(null);

      if (!handleActionError(error)) {
        const nextMessage =
          error.status === 409
            ? "이 문제에는 채점용 테스트케이스가 없어 아직 제출할 수 없습니다."
            : error.message;
        setMessage(nextMessage);
        appendTerminalLines([createTerminalLine("error", nextMessage)]);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <main className="submit-state">제출 페이지를 불러오는 중입니다.</main>;
  }

  if (!problem) {
    return (
      <main className="submit-state">
        <p>{loadError || "문제를 찾을 수 없습니다."}</p>
        <Link to="/problems">문제 목록으로 돌아가기</Link>
      </main>
    );
  }

  const memoryLimitMb = problem.languageMemoryLimitsMb?.[language] ?? problem.memoryLimitMb;

  return (
    <main className="submit-page">
      <header className="submit-header">
        <div>
          <Link to={`/problems/${problem.id}`} className="submit-header__back">
            문제로 돌아가기
          </Link>
          <h1>
            {problem.id}. {problem.title}
          </h1>
          <div className="submit-header__meta">
            <span>시간 제한 {problem.timeLimitMs}ms</span>
            <span>메모리 제한 {memoryLimitMb}MB</span>
            {problem.tags?.length > 0 && <span>{problem.tags.join(", ")}</span>}
            <Link to={`/problems/${problem.id}/submissions`}>내 제출 기록</Link>
          </div>
        </div>
      </header>

      <section className="submit-workspace">
        <CodeEditorPanel
          decor={decor}
          code={code}
          language={language}
          languageOptions={judgeLanguageOptions}
          isRunning={isRunning}
          isSubmitting={isSubmitting}
          onChangeCode={handleCodeChange}
          draftStatus={draft.status === "failed"
            ? "임시저장 코드를 불러오지 못했습니다. 다시 불러온 뒤 편집할 수 있습니다."
            : draft.status === "loading" ? "임시저장 불러오는 중…" : saveStatus}
          draftBusy={draft.status === "loading"}
          draftReadOnly={!draftReady}
          draftLanguageLocked={saveStatus === "저장 대기 중…" || saveStatus === "임시저장 중…"}
          onRetryDraft={draft.status === "failed" ? () => restoreDraft(id, language, draft.fallback) : undefined}
          onRetrySave={saveStatus === "임시저장 실패"
            ? () => setDraftEdit({ code, at: Date.now() - 2000 })
            : undefined}
          onChangeLanguage={handleLanguageChange}
          onRunExamples={handleRun}
          onSubmit={handleSubmit}
        />

        <aside className="submit-result-panel">
          <section className="submit-guide">
            <h2>실행 안내</h2>
            <p>
              코드는 채점 서버에서 실행됩니다. 표준 입력을 읽고 표준 출력으로 답을
              출력하세요. Java는 <code>Main</code> 클래스로 작성합니다.
            </p>
          </section>

          <RunnerPanel
            activeView={activeRunView}
            exampleRunResult={exampleRunResult}
            input={terminalInput}
            isRunning={isRunning}
            lines={terminalLines}
            message={message}
            onChangeInput={setTerminalInput}
            onClear={resetTerminal}
            onRunInput={handleRunInput}
            onSelectView={setActiveRunView}
          />
        </aside>
      </section>

      <SubmitResultModal
        problemId={problem.id}
        submission={submission}
        onClose={() => setSubmission(null)}
      />
    </main>
  );
}

export default ProblemSubmitPage;
