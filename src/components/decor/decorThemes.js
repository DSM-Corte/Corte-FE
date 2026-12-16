import * as winter from "./winter/winterParticles";
import * as jazz from "./jazz/jazzParticles";
import * as memory from "./memory/memoryParticles";
import * as night from "./night/nightParticles";
import "./decor.css";
import "./winter/winter.css";
import "./jazz/jazz.css";
import "./memory/memory.css";
import "./night/night.css";

// 꾸미기 테마 목록. 헤더 메뉴와 화면 효과가 같이 쓴다
// swatch는 메뉴에 보이는 색 동그라미 배경이다
export const DECOR_OPTIONS = [
  { value: "none", label: "꾸미기 없음", description: "기본 화면", swatch: "var(--color-hairline)" },
  {
    value: "winter",
    label: "겨울 크리스마스",
    description: "눈, 전구, 크리스마스 카운트다운",
    swatch: "linear-gradient(135deg, #dc2626, #16a34a)",
  },
  {
    value: "jazz",
    label: "별빛 재즈",
    description: "라라랜드처럼 보랏빛 밤하늘과 노란 포인트",
    swatch: "linear-gradient(135deg, #312e81, #7c3aed 60%, #facc15)",
  },
  {
    value: "memory",
    label: "지워지는 기억",
    description: "이터널 선샤인처럼 겨울 바다와 귤색 포인트",
    swatch: "linear-gradient(135deg, #64748b, #93c5fd 55%, #f97316)",
  },
  {
    value: "night",
    label: "사라지는 밤",
    description: "오세이사처럼 라벤더빛 밤바다와 일기장",
    swatch: "linear-gradient(135deg, #1e1b4b, #a78bfa 60%, #fbcfe8)",
  },
];

// 화면 전체 효과를 그리는 함수 묶음. none은 효과가 없다
export const DECOR_THEMES = { winter, jazz, memory, night };
