import { StateEffect, StateField } from "@codemirror/state";
import { Decoration, ViewPlugin } from "@codemirror/view";
import "./codeEffects.css";

// 꾸미기 테마별 코드 입력 효과
// 방금 쓴 글자는 쓴 시각을 기억해 두고, 단어마다 나이에 맞는 클래스를 붙인다
// 처음 불러온 코드는 나이를 모르므로 오래된 코드로 본다

const TICK_MS = 400;
// 이 시간이 지난 기록은 버린다. 가장 늦게 바뀌는 효과보다 길어야 한다
const KEEP_MS = 12000;
// 시간이 지나도 모양이 바뀌지 않는 테마는 기록을 버리지 않고 틱도 돌리지 않는다
const TIMELESS_DECORS = ["winter"];
const SNOW_AFTER_MS = 2000;

const tickEffect = StateEffect.define();

// 단어 나이(ms)를 받아 붙일 클래스를 돌려준다. 없으면 null
const CLASS_BY_DECOR = {
  // 에디터는 눈밭이다. 친 글자와 밟은 단어는 발자국처럼 눈이 파여 계속 드러나 있고, 아직 밟지 않은 코드만 눈에 덮여 있다
  winter: (age) => (age === Infinity ? "cm-fx-snow" : "cm-fx-trod"),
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
// keepMs가 null이면 기록을 버리지 않는다
function createTypedField(keepMs) {
  return StateField.define({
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

      // 커서를 옮기거나 클릭해서 밟은 단어도 방금 쓴 글자처럼 다룬다
      if (!transaction.docChanged && transaction.isUserEvent("select")) {
        const word = transaction.state.wordAt(transaction.newSelection.main.head);

        if (word) {
          next = [...next, { from: word.from, to: word.to, at: Date.now() }];
        }
      }

      if (keepMs !== null && transaction.effects.some((effect) => effect.is(tickEffect))) {
        const now = Date.now();
        next = next.filter((range) => now - range.at < keepMs);
      }

      // 기록이 끝없이 늘지 않게 오래된 것부터 버린다
      return next.length > 3000 ? next.slice(-3000) : next;
    },
  });
}

function buildDecorations(view, classFor, typedField) {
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

      const className = classFor(age);

      if (className) {
        marks.push(Decoration.mark({ class: className }).range(from, to));
      }
    }
  }

  return Decoration.set(marks, true);
}

function createPlugin(classFor, typedField, timeless) {
  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = buildDecorations(view, classFor, typedField);
        // 방금 쓴 글자가 남아 있는 동안만 나이를 다시 계산한다
        this.timer = window.setInterval(() => {
          if (!timeless && !document.hidden && view.state.field(typedField).length > 0) {
            view.dispatch({ effects: tickEffect.of(null) });
          }
        }, TICK_MS);
      }

      update(update) {
        const ticked = update.transactions.some((transaction) =>
          transaction.effects.some((effect) => effect.is(tickEffect)),
        );

        if (update.docChanged || update.viewportChanged || ticked) {
          this.decorations = buildDecorations(update.view, classFor, typedField);
        }
      }

      destroy() {
        window.clearInterval(this.timer);
      }
    },
    { decorations: (plugin) => plugin.decorations },
  );
}

// 글자를 칠 때마다 커서에서 터지는 입자와 충격 링
// count는 입자 수 범위, size는 글자 크기 범위(px), fall이 true면 위로 튀었다가 떨어진다
const BURST_BY_DECOR = {
  winter: {
    glyphs: ["❄", "❅", "❆", "●", "•"],
    color: "#0ea5e9",
    glow: "rgba(255, 255, 255, 0.9)",
    ring: "rgba(14, 165, 233, 0.85)",
    count: [6, 10],
    size: [8, 20],
    spread: 56,
    rise: 38,
    fall: true,
  },
  jazz: {
    glyphs: ["♪", "♫", "★", "✦"],
    color: "#facc15",
    glow: "#a855f7",
    ring: "rgba(250, 204, 21, 0.9)",
    count: [4, 7],
    size: [12, 24],
    spread: 50,
    rise: -54,
    fall: false,
  },
  night: {
    glyphs: ["✦", "✧", "✺", "·"],
    color: "#f0abfc",
    glow: "#818cf8",
    ring: "rgba(240, 171, 252, 0.9)",
    count: [4, 7],
    size: [10, 22],
    spread: 46,
    rise: -48,
    fall: false,
  },
  memory: {
    glyphs: ["✿", "❀", "❁", "•"],
    color: "#fb923c",
    glow: "#fdba74",
    ring: "rgba(251, 146, 60, 0.85)",
    count: [4, 7],
    size: [10, 22],
    spread: 52,
    rise: 46,
    fall: true,
  },
};

const MAX_LIVE_PARTICLES = 70;

function randomBetween([min, max]) {
  return min + Math.random() * (max - min);
}

function createBurstPlugin(decor) {
  const burst = BURST_BY_DECOR[decor];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.view = view;
        this.frameId = 0;
        this.layer = document.createElement("div");
        this.layer.className = "cm-fx-burst-layer";
        this.layer.setAttribute("aria-hidden", "true");
        view.dom.closest(".code-editor-shell")?.appendChild(this.layer);
      }

      update(update) {
        const typed = update.docChanged && update.transactions.some((transaction) => transaction.isUserEvent("input"));
        const stepped = !update.docChanged && update.transactions.some((transaction) => transaction.isUserEvent("select"));

        if ((!typed && !stepped) || reduceMotion) {
          return;
        }

        // 화면 크기를 읽는 일은 업데이트가 끝난 다음 프레임에 한다
        // 커서만 옮길 때는 입자를 적게 낸다
        window.cancelAnimationFrame(this.frameId);
        this.frameId = window.requestAnimationFrame(() => this.emit(stepped ? 0.4 : 1));
      }

      emit(strength) {
        const { view, layer } = this;
        const shell = layer.parentElement;
        const coords = view.coordsAtPos(view.state.selection.main.head);

        if (!shell || !coords || layer.childElementCount >= MAX_LIVE_PARTICLES) {
          return;
        }

        const shellRect = shell.getBoundingClientRect();
        const x = coords.left - shellRect.left;
        const y = coords.top - shellRect.top;
        const centerY = (coords.top + coords.bottom) / 2 - shellRect.top;

        const ring = document.createElement("span");

        ring.className = "cm-fx-ring";
        ring.style.left = `${x}px`;
        ring.style.top = `${centerY}px`;
        ring.style.setProperty("--ring-color", burst.ring);
        ring.addEventListener("animationend", () => ring.remove(), { once: true });
        layer.appendChild(ring);

        const count = Math.max(2, Math.round(randomBetween(burst.count) * strength));

        for (let index = 0; index < count; index += 1) {
          const particle = document.createElement("span");
          const side = (Math.random() - 0.5) * 2 * burst.spread;
          const lift = burst.rise * (0.6 + Math.random() * 0.8);

          particle.className = "cm-fx-burst";
          particle.textContent = burst.glyphs[Math.floor(Math.random() * burst.glyphs.length)];
          particle.style.left = `${x}px`;
          particle.style.top = `${y}px`;
          particle.style.fontSize = `${randomBetween(burst.size).toFixed(1)}px`;
          particle.style.color = burst.color;
          particle.style.setProperty("--glow", burst.glow);
          // 눈가루는 위로 튀었다가 떨어지고, 나머지는 한 방향으로 흐른다
          particle.style.setProperty("--mx", `${(side * 0.6).toFixed(0)}px`);
          particle.style.setProperty("--my", `${(burst.fall ? -Math.abs(burst.rise) * (0.5 + Math.random() * 0.7) : lift * 0.55).toFixed(0)}px`);
          particle.style.setProperty("--dx", `${side.toFixed(0)}px`);
          particle.style.setProperty("--dy", `${(burst.fall ? Math.abs(lift) * (0.6 + Math.random() * 0.6) : lift).toFixed(0)}px`);
          particle.style.setProperty("--spin", `${Math.round((Math.random() - 0.5) * 260)}deg`);
          particle.style.animationDelay = `${Math.round(Math.random() * 60)}ms`;
          particle.addEventListener("animationend", () => particle.remove(), { once: true });
          layer.appendChild(particle);
        }
      }

      destroy() {
        window.cancelAnimationFrame(this.frameId);
        this.layer.remove();
      }
    },
  );
}

export function createCodeEffects(decor) {
  const classFor = CLASS_BY_DECOR[decor];

  if (!classFor) {
    return [];
  }

  const timeless = TIMELESS_DECORS.includes(decor);
  const typedField = createTypedField(timeless ? null : KEEP_MS);

  return [typedField, createPlugin(classFor, typedField, timeless), createBurstPlugin(decor)];
}
