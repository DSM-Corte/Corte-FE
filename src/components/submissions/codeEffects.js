import { StateEffect, StateField } from "@codemirror/state";
import { Decoration, ViewPlugin } from "@codemirror/view";
import "./codeEffects.css";

// 꾸미기 테마별 코드 입력 효과
// 방금 쓴 글자는 쓴 시각을 기억해 두고, 단어마다 나이에 맞는 클래스를 붙인다
// 처음 불러온 코드는 나이를 모르므로 오래된 코드로 본다

const TICK_MS = 400;
// 이 시간이 지난 기록은 버린다. 가장 늦게 바뀌는 효과보다 길어야 한다
const KEEP_MS = 12000;
const SNOW_AFTER_MS = 2000;

const tickEffect = StateEffect.define();

// 단어 나이(ms)를 받아 붙일 클래스를 돌려준다. 없으면 null
// 같은 단어는 항상 같은 모양이 되도록 단어 글자로 만든 숫자(shape)를 함께 받는다
const CLASS_BY_DECOR = {
  winter: (age, shape) => (age >= SNOW_AFTER_MS ? `cm-fx-snow cm-fx-snow-${shape % 3}` : null),
  jazz: (age) => (age < 1500 ? "cm-fx-jazz" : null),
  night: (age) => (age < 2500 ? "cm-fx-night" : null),
  memory: (age) => {
    if (age >= 6000) {
      return "cm-fx-memory cm-fx-memory-2";
    }

    return age >= SNOW_AFTER_MS ? "cm-fx-memory cm-fx-memory-1" : null;
  },
};

export function hasCodeEffects(decor) {
  return Boolean(CLASS_BY_DECOR[decor]);
}

// 방금 입력한 범위와 시각. 글을 고치면 위치를 따라 움직인다
const typedField = StateField.define({
  create: () => [],
  update(ranges, transaction) {
    let next = ranges;

    if (transaction.docChanged) {
      next = ranges
        .map((range) => ({
          from: transaction.changes.mapPos(range.from, 1),
          to: transaction.changes.mapPos(range.to, -1),
          at: range.at,
        }))
        .filter((range) => range.from < range.to);

      const now = Date.now();
      transaction.changes.iterChanges((fromA, toA, fromB, toB) => {
        if (toB > fromB) {
          next.push({ from: fromB, to: toB, at: now });
        }
      });
    }

    if (transaction.effects.some((effect) => effect.is(tickEffect))) {
      const now = Date.now();
      next = next.filter((range) => now - range.at < KEEP_MS);
    }

    return next;
  },
});

function getShape(word) {
  let sum = 0;

  for (let index = 0; index < word.length; index += 1) {
    sum += word.charCodeAt(index);
  }

  return sum;
}

function buildDecorations(view, classFor) {
  const ranges = view.state.field(typedField);
  const now = Date.now();
  const marks = [];

  for (const visible of view.visibleRanges) {
    const text = view.state.doc.sliceString(visible.from, visible.to);

    for (const match of text.matchAll(/\S+/g)) {
      const from = visible.from + match.index;
      const to = from + match[0].length;
      let age = Infinity;

      for (const range of ranges) {
        if (range.from < to && range.to > from) {
          age = Math.min(age, now - range.at);
        }
      }

      const className = classFor(age, getShape(match[0]));

      if (className) {
        marks.push(Decoration.mark({ class: className }).range(from, to));
      }
    }
  }

  return Decoration.set(marks, true);
}

function createPlugin(classFor) {
  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = buildDecorations(view, classFor);
        // 방금 쓴 글자가 남아 있는 동안만 나이를 다시 계산한다
        this.timer = window.setInterval(() => {
          if (!document.hidden && view.state.field(typedField).length > 0) {
            view.dispatch({ effects: tickEffect.of(null) });
          }
        }, TICK_MS);
      }

      update(update) {
        const ticked = update.transactions.some((transaction) =>
          transaction.effects.some((effect) => effect.is(tickEffect)),
        );

        if (update.docChanged || update.viewportChanged || ticked) {
          this.decorations = buildDecorations(update.view, classFor);
        }
      }

      destroy() {
        window.clearInterval(this.timer);
      }
    },
    { decorations: (plugin) => plugin.decorations },
  );
}

export function createCodeEffects(decor) {
  const classFor = CLASS_BY_DECOR[decor];

  return classFor ? [typedField, createPlugin(classFor)] : [];
}
