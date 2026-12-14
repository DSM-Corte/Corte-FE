const keywordPatternByLanguage = {
  python:
    /\b(?:False|None|True|and|as|assert|async|await|break|class|continue|def|elif|else|except|finally|for|from|if|import|in|is|lambda|not|or|pass|print|raise|return|try|while|with|yield)\b/,
  javascript:
    /\b(?:async|await|break|case|catch|class|const|continue|default|else|export|finally|for|from|function|if|import|let|new|null|return|switch|throw|try|undefined|var|while)\b/,
  // C, C++, Java, C#
  clike:
    /\b(?:abstract|auto|bool|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|foreach|if|implements|import|in|int|interface|long|namespace|new|null|nullptr|package|private|protected|public|return|short|static|struct|switch|template|this|throw|throws|try|typedef|unsigned|using|var|void|while)\b/,
};

function getSyntaxTokenType(token, language) {
  const keywordPattern =
    keywordPatternByLanguage[language] ?? keywordPatternByLanguage.javascript;

  if (/^\/\/|^#/.test(token)) {
    return "comment";
  }

  if (/^["'`]/.test(token)) {
    return "string";
  }

  if (/^\d/.test(token)) {
    return "number";
  }

  if (keywordPattern.test(token)) {
    return "keyword";
  }

  return "";
}

export function renderHighlightedCode(line, language) {
  const tokenPattern =
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/.*|#.*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const parts = String(line || " ").split(tokenPattern);

  return parts.map((part, index) => {
    if (!part) {
      return null;
    }

    const tokenType = getSyntaxTokenType(part, language);

    return (
      <span className={tokenType ? `syntax-token syntax-token--${tokenType}` : ""} key={index}>
        {part}
      </span>
    );
  });
}
