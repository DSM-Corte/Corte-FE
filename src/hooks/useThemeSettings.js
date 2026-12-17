import { useCallback, useEffect, useRef, useState } from "react";
import { isAuthenticated } from "../api/AuthApi";
import { getMyTheme, updateMyTheme } from "../api/UserApi";
import { DECOR_OPTIONS } from "../components/decor/decorThemes";

const THEME_STORAGE_KEY = "cotre_theme";
const ACCENT_STORAGE_KEY = "cotre_accent";
const DECOR_STORAGE_KEY = "corte_decor";
const ACCENT_COLORS = ["red", "orange", "yellow", "green", "blue", "indigo", "violet", "pink"];

function getInitialAccent() {
  const storedAccent = window.localStorage.getItem(ACCENT_STORAGE_KEY);

  if (ACCENT_COLORS.includes(storedAccent)) {
    return storedAccent;
  }

  return "blue";
}

// 고른 꾸미기 테마가 없으면 12월과 1월에는 겨울 꾸미기를 켜고, 그 밖에는 끈다
function getInitialDecor() {
  const storedDecor = window.localStorage.getItem(DECOR_STORAGE_KEY);

  for (const option of DECOR_OPTIONS) {
    if (option.value === storedDecor) {
      return storedDecor;
    }
  }

  const month = new Date().getMonth();
  return month === 11 || month === 0 ? "winter" : "none";
}

// 저장 요청을 하나씩 차례로 보내서 서버에 마지막으로 고른 값이 남게 한다
let themeSaveQueue = Promise.resolve();

// 로그인한 회원만 서버에 저장한다. 실패해도 화면 테마는 바꾼 채로 두고 다음 로그인 때 서버 값을 다시 불러온다
function saveThemeToServer(change) {
  if (!isAuthenticated()) {
    return;
  }

  themeSaveQueue = themeSaveQueue.then(() => updateMyTheme(change)).catch(() => {});
}

function getInitialTheme() {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

  if (storedTheme === "dark" || storedTheme === "light") {
    return storedTheme;
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function useThemeSettings() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [accent, setAccent] = useState(getInitialAccent);
  const [decor, setDecor] = useState(getInitialDecor);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  }, [accent]);

  // 꾸미기 테마는 이 브라우저에만 저장한다
  useEffect(() => {
    document.documentElement.dataset.decor = decor;
    window.localStorage.setItem(DECOR_STORAGE_KEY, decor);
  }, [decor]);

  // 서버 테마를 불러오는 동안 사용자가 테마를 바꿨는지 기억한다
  const userChangedThemeRef = useRef(false);

  // 서버는 대문자(DARK, PINK), 화면은 소문자(dark, pink)를 쓴다
  // 서버 테마를 불러오는 effect가 매번 다시 돌지 않도록 함수를 한 번만 만든다
  const loadServerTheme = useCallback(() => {
    userChangedThemeRef.current = false;

    getMyTheme()
      .then((serverTheme) => {
        // 불러오는 사이에 사용자가 바꿨으면 늦게 온 서버 값으로 덮어쓰지 않는다
        if (userChangedThemeRef.current) {
          return;
        }

        setTheme(serverTheme.mode.toLowerCase());
        setAccent(serverTheme.color.toLowerCase());
      })
      .catch(() => {});
  }, []);

  function changeTheme(nextTheme) {
    userChangedThemeRef.current = true;
    setTheme(nextTheme);
    saveThemeToServer({ mode: nextTheme.toUpperCase() });
  }

  function toggleTheme() {
    changeTheme(theme === "dark" ? "light" : "dark");
  }

  function changeAccent(nextAccent) {
    userChangedThemeRef.current = true;
    setAccent(nextAccent);
    saveThemeToServer({ color: nextAccent.toUpperCase() });
  }

  return {
    theme,
    accent,
    decor,
    setDecor,
    toggleTheme,
    changeTheme,
    changeAccent,
    loadServerTheme,
  };
}
