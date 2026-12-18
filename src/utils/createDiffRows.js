export function createDiffRows(originalCode, suggestedCode) {
  const originalLines = String(originalCode ?? "").split("\n");
  const suggestedLines = String(suggestedCode ?? "").split("\n");
  const rows = [];
  let left = 0;
  let right = 0;

  while (left < originalLines.length || right < suggestedLines.length) {
    const originalLine = originalLines[left] ?? "";
    const suggestedLine = suggestedLines[right] ?? "";

    if (originalLine === suggestedLine) {
      rows.push({ type: "same", left: left + 1, right: right + 1, code: originalLine });
      left += 1;
      right += 1;
      continue;
    }

    if (suggestedLine && originalLines[left] !== suggestedLine) {
      rows.push({ type: "added", left: "", right: right + 1, code: suggestedLine });
      right += 1;
      continue;
    }

    rows.push({ type: "removed", left: left + 1, right: "", code: originalLine });
    left += 1;
  }

  return rows;
}
