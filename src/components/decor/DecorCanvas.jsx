import { useEffect, useRef } from "react";
import { DECOR_THEMES } from "./decorThemes";

// 고른 꾸미기 테마의 움직이는 효과(눈, 별, 빛 조각)를 화면 전체에 그린다
// 각 테마는 decorThemes.js에 createParticles, updateParticles, drawParticles 세 함수를 준다
// 클릭은 아래 화면으로 그대로 통과한다
function DecorCanvas({ decor }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const theme = DECOR_THEMES[decor];

    if (!theme) {
      return undefined;
    }

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    // 움직임 줄이기를 켠 사용자에게는 멈춘 화면만 보여준다
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles = [];
    let frameId = 0;
    let time = 0;

    function isDarkTheme() {
      return document.documentElement.dataset.theme === "dark";
    }

    function resize() {
      const ratio = window.devicePixelRatio || 1;

      // 선명하게 보이도록 화면 배율만큼 크게 그리고 좌표는 CSS 픽셀로 쓴다
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = theme.createParticles(window.innerWidth, window.innerHeight);
    }

    function draw() {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      theme.drawParticles(context, particles, {
        width: window.innerWidth,
        height: window.innerHeight,
        isDark: isDarkTheme(),
        time,
      });
    }

    function tick() {
      time += 1;
      theme.updateParticles(particles, {
        width: window.innerWidth,
        height: window.innerHeight,
        time,
      });
      draw();
      frameId = window.requestAnimationFrame(tick);
    }

    function handleResize() {
      resize();
      draw();
    }

    // 다른 탭을 보고 있으면 멈춰서 배터리를 아낀다
    function handleVisibilityChange() {
      window.cancelAnimationFrame(frameId);

      if (!document.hidden && !reduceMotion) {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    handleResize();

    if (!reduceMotion) {
      frameId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [decor]);

  if (!DECOR_THEMES[decor]) {
    return null;
  }

  return <canvas ref={canvasRef} className="decor-canvas" aria-hidden="true" />;
}

export default DecorCanvas;
