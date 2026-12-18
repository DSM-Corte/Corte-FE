import { useState } from "react";
import Button from "../common/Button";
import { hasCodeEffects } from "./codeEffects";
import CodeMirrorEditor from "./CodeMirrorEditor";

const EFFECT_STORAGE_KEY = "corte_code_effects";

function CodeEditorPanel({
  decor = "none",
  code,
  language,
  languageOptions,
  isRunning,
  isSubmitting,
  runLabel = "예제 실행",
  submitLabel = "제출",
  onChangeCode,
  onChangeLanguage,
  onRunExamples,
  onSubmit,
  draftStatus,
  draftBusy,
  draftReadOnly,
  draftLanguageLocked,
  onRetryDraft,
  onRetrySave,
}) {
  // 효과 켜짐 여부는 이 브라우저에 저장한다. 처음에는 켜져 있다
  const [effectsOn, setEffectsOn] = useState(
    () => window.localStorage.getItem(EFFECT_STORAGE_KEY) !== "off",
  );
  const canUseEffects = hasCodeEffects(decor);

  function toggleEffects() {
    const next = !effectsOn;

    setEffectsOn(next);
    window.localStorage.setItem(EFFECT_STORAGE_KEY, next ? "on" : "off");
  }

  return (
    <article className="submit-editor-panel">
      <div className="submit-toolbar">
        <label className="submit-language">
          <span>언어</span>
          <select
            className="input"
            value={language}
            disabled={draftBusy || draftLanguageLocked}
            onChange={(event) => onChangeLanguage(event.target.value)}
          >
            {languageOptions.map((option) => (
              <option value={option.key} key={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="submit-toolbar__actions">
          {canUseEffects && (
            <Button
              type="button"
              variant="pearl"
              size="medium"
              aria-pressed={effectsOn}
              onClick={toggleEffects}
            >
              입력 효과 {effectsOn ? "켜짐" : "꺼짐"}
            </Button>
          )}
          {(onRetryDraft || onRetrySave) && (
            <Button type="button" variant="pearl" size="medium" onClick={onRetryDraft ?? onRetrySave}>
              {onRetryDraft ? "다시 불러오기" : "저장 재시도"}
            </Button>
          )}
          <Button
            type="button"
            variant="pearl"
            size="medium"
            loading={isRunning}
            disabled={isSubmitting || draftBusy}
            onClick={onRunExamples}
          >
            {runLabel}
          </Button>
          <Button
            type="button"
            size="medium"
            loading={isSubmitting}
            disabled={isRunning || draftBusy}
            onClick={onSubmit}
          >
            {submitLabel}
          </Button>
        </div>
      </div>

      {draftStatus && <p role="status">{draftStatus}</p>}
      <CodeMirrorEditor
        value={code}
        language={language}
        onChange={onChangeCode}
        readOnly={draftReadOnly}
        effectDecor={canUseEffects && effectsOn ? decor : "none"}
      />
    </article>
  );
}

export default CodeEditorPanel;
