import CodeMirror from "@uiw/react-codemirror";
import { acceptCompletion, autocompletion } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { keymap } from "@codemirror/view";
import { useMemo } from "react";
import { createCodeEffects } from "./codeEffects";

const completionKeymap = keymap.of([
  {
    key: "Tab",
    run: acceptCompletion,
  },
  indentWithTab,
]);

// 채점 API의 언어 이름(PYTHON 등)과 기존 소문자 키를 함께 받는다
function getLanguageExtensions(language) {
  const languageKey = String(language ?? "").toLowerCase();

  if (languageKey === "python") {
    return [python()];
  }

  if (languageKey === "javascript") {
    return [javascript()];
  }

  return [];
}

// effectDecor는 입력 효과를 줄 꾸미기 테마 이름이다. 효과를 끄면 "none"을 받는다
function CodeMirrorEditor({ value, language, onChange, readOnly, effectDecor = "none" }) {
  const extensions = useMemo(
    () => [
      autocompletion({ defaultKeymap: false }),
      completionKeymap,
      ...getLanguageExtensions(language),
      ...createCodeEffects(effectDecor),
    ],
    [language, effectDecor],
  );

  return (
    <div className="code-editor-shell" data-fx={effectDecor}>
      <CodeMirror
        value={value}
        readOnly={readOnly}
        editable={!readOnly}
        height="var(--editor-height)"
        theme={oneDark}
        extensions={extensions}
        basicSetup={{
          autocompletion: false,
          bracketMatching: true,
          closeBrackets: true,
          foldGutter: true,
          highlightActiveLine: true,
          highlightActiveLineGutter: true,
          highlightSelectionMatches: true,
          lineNumbers: true,
        }}
        className="code-editor"
        aria-label="제출 코드"
        onChange={onChange}
      />
    </div>
  );
}

export default CodeMirrorEditor;
