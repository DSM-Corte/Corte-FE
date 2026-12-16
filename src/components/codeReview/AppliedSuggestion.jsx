import { useMemo, useState } from "react";
import { createExecution, getVerdictLabel, waitForJob } from "../../api/JudgeApi";
import { createDiffRows } from "../../utils/createDiffRows";
import Button from "../common/Button";

function AppliedSuggestion({ review, code, stdin, onChangeStdin, onClose, onRunStart, onError }) {
  const [runResult, setRunResult] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const rows = useMemo(() => createDiffRows(review.code, code), [review.code, code]);

  async function handleRun() {
    if (isRunning) {
      return;
    }

    setIsRunning(true);
    setRunResult(null);
    onRunStart();

    try {
      const execution = await createExecution({
        problemId: review.problemId,
        language: review.language,
        code,
        stdin,
      });
      setRunResult(await waitForJob("execution", execution.id));
    } catch (error) {
      onError(error);
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <section className="review-suggestion-section review-suggestion-section--full">
      <div className="review-section-heading">
        <div>
          <p>적용 결과</p>
          <h2>제안을 적용한 코드</h2>
        </div>
        <Button type="button" variant="pearl" size="small" onClick={onClose}>
          닫기
        </Button>
      </div>
      <div className="review-diff">
        {rows.map((row, index) => (
          <div className={`review-diff__row review-diff__row--${row.type}`} key={index}>
            <span>{row.left}</span>
            <span>{row.right}</span>
            <code>{row.code || " "}</code>
          </div>
        ))}
      </div>
      <div className="review-applied-run">
        <textarea
          value={stdin}
          onChange={(event) => onChangeStdin(event.target.value)}
          placeholder="stdin 입력 (선택)"
          aria-label="실행 입력"
        />
        <Button type="button" size="small" loading={isRunning} onClick={handleRun}>
          적용한 코드 실행
        </Button>
        {runResult && (
          <pre className="review-applied-run__output">
            {runResult.verdict === "FINISHED"
              ? runResult.stdout || "(출력 없음)"
              : getVerdictLabel(runResult.verdict)}
            {runResult.stderr ? `\n[stderr]\n${runResult.stderr}` : ""}
            {runResult.message ? `\n${runResult.message}` : ""}
          </pre>
        )}
      </div>
    </section>
  );
}

export default AppliedSuggestion;
