import JazzBanner from "./jazz/JazzBanner";
import MemoryBanner from "./memory/MemoryBanner";
import NightBanner from "./night/NightBanner";
import WinterBanner from "./winter/WinterBanner";

// 고른 꾸미기 테마의 메인 배너를 보여준다. 꾸미기가 없으면 아무것도 그리지 않는다
function DecorBanner({ decor }) {
  if (decor === "winter") {
    return <WinterBanner />;
  }

  if (decor === "jazz") {
    return <JazzBanner />;
  }

  if (decor === "memory") {
    return <MemoryBanner />;
  }

  if (decor === "night") {
    return <NightBanner />;
  }

  return null;
}

export default DecorBanner;
