import { Link } from "react-router";

// 배너 하늘에서 반짝이는 별 위치(x, y, 크기, 깜빡임 지연 초)
const SKY_STARS = [
  [560, 34, 1, 0],
  [612, 96, 0.7, 1.2],
  [700, 28, 0.8, 2.1],
  [742, 82, 1.2, 0.6],
  [808, 40, 0.7, 1.7],
  [866, 108, 0.9, 2.6],
  [928, 30, 1.1, 0.9],
  [952, 128, 0.6, 1.4],
  [500, 150, 0.6, 2.3],
  [660, 150, 0.7, 0.3],
];

// 앞쪽 건물에 켜진 창문 위치
const WINDOWS = [
  [150, 252],
  [160, 262],
  [188, 236],
  [188, 248],
  [232, 266],
  [300, 258],
  [392, 252],
  [430, 244],
  [430, 256],
  [484, 268],
  [548, 262],
  [606, 274],
  [652, 258],
  [668, 266],
];

// 오선 위에 떠 있는 음표 위치와 떠오르는 지연 초
const STAFF_NOTES = [
  [520, 104, 0],
  [610, 86, 1.1],
  [700, 104, 2.2],
  [850, 80, 0.6],
];

// 4갈래로 빛나는 별 모양. 가운데가 (x, y)이고 r만큼 뻗는다
function getStarPath(x, y, r) {
  const thin = r * 0.22;

  return `M${x} ${y - r} L${x + thin} ${y - thin} L${x + r} ${y} L${x + thin} ${y + thin} L${x} ${y + r} L${x - thin} ${y + thin} L${x - r} ${y} L${x - thin} ${y - thin} Z`;
}

// 메인 화면 맨 위에 보이는 별빛 재즈 테마 배너
// 해 질 녘 보랏빛 하늘, 도시 실루엣, 가로등 두 개, 피아노 건반을 그린다
function JazzBanner() {
  const stars = [];
  const windows = [];
  const notes = [];

  for (let i = 0; i < SKY_STARS.length; i += 1) {
    const [x, y, scale, delay] = SKY_STARS[i];

    stars.push(
      <path
        key={i}
        className="jazz-banner__twinkle"
        d={getStarPath(x, y, 7 * scale)}
        style={{ animationDelay: `${delay}s` }}
      />,
    );
  }

  for (let i = 0; i < WINDOWS.length; i += 1) {
    const [x, y] = WINDOWS[i];

    windows.push(<rect key={i} x={x} y={y} width="4" height="5" rx="0.5" />);
  }

  for (let i = 0; i < STAFF_NOTES.length; i += 1) {
    const [x, y, delay] = STAFF_NOTES[i];

    notes.push(
      <g key={i} className="jazz-banner__note" style={{ animationDelay: `${delay}s` }}>
        <use href="#jazz-note" x={x} y={y} />
      </g>,
    );
  }

  return (
    <section className="jazz-banner" aria-label="별빛 재즈 테마 안내">
      <svg
        className="jazz-banner__scene"
        viewBox="0 0 980 320"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="jazz-glow">
            <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#fcd34d" stopOpacity="0.45" />
            <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="jazz-cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fde68a" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="jazz-moon-halo">
            <stop offset="0.4" stopColor="#fff7e0" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff7e0" stopOpacity="0" />
          </radialGradient>

          {/* 8분음표 하나 */}
          <g id="jazz-note">
            <ellipse cx="0" cy="0" rx="5.5" ry="4" transform="rotate(-20)" />
            <rect x="4" y="-24" width="1.6" height="24" />
            <path d="M5.6 -24 Q14 -18 10 -8 Q12 -16 5.6 -18 Z" />
          </g>

          {/* 옛날 가로등. 기둥 가운데가 x=0이다 */}
          <g id="jazz-lamp">
            <rect x="-8" y="280" width="16" height="10" rx="2" fill="#0d0720" />
            <rect x="-5" y="272" width="10" height="8" fill="#0d0720" />
            <rect x="-2.5" y="174" width="5" height="100" fill="#0d0720" />
            <rect x="-5" y="210" width="10" height="4" rx="1" fill="#0d0720" />
            <rect x="-11" y="170" width="22" height="5" rx="1" fill="#0d0720" />
            <rect x="-9" y="148" width="18" height="22" fill="#fde68a" />
            <rect x="-1" y="148" width="2" height="22" fill="#0d0720" opacity="0.6" />
            <path d="M-15 149 L0 134 L15 149 Z" fill="#0d0720" />
            <circle cx="0" cy="130" r="3" fill="#0d0720" />
          </g>
        </defs>

        {/* 달 */}
        <circle cx="640" cy="52" r="44" fill="url(#jazz-moon-halo)" />
        <circle cx="640" cy="52" r="16" fill="#fff4d6" opacity="0.92" />

        <g className="jazz-banner__stars">{stars}</g>

        {/* 하늘에 흐르는 오선과 음표 */}
        <g className="jazz-banner__staff" fill="none" strokeWidth="1">
          <path d="M430 126 C560 66 700 156 980 76" />
          <path d="M430 133 C560 73 700 163 980 83" />
          <path d="M430 140 C560 80 700 170 980 90" />
          <path d="M430 147 C560 87 700 177 980 97" />
          <path d="M430 154 C560 94 700 184 980 104" />
        </g>
        <g className="jazz-banner__notes">{notes}</g>

        {/* 멀리 있는 도시와 가까운 도시 */}
        <path
          className="jazz-banner__city-far"
          d="M0 300 V250 H40 V232 H70 V244 H110 V214 H130 V206 H150 V214 H170 V240 H210 V226 H250 V238 H300 V218 H330 V196 H345 V218 H370 V236 H420 V222 H470 V242 H520 V212 H560 V230 H610 V246 H650 V220 H690 V234 H740 V214 H780 V238 H830 V224 H880 V244 H930 V228 H980 V300 Z"
        />
        <path
          className="jazz-banner__city-near"
          d="M0 300 V268 H60 V256 H90 V262 H140 V246 H175 V232 H185 V220 H195 V232 H215 V258 H270 V250 H320 V264 H380 V244 H420 V236 H440 V244 H470 V260 H530 V252 H590 V266 H640 V248 H700 V258 H760 V270 H820 V262 H900 V254 H980 V300 Z"
        />
        <g className="jazz-banner__windows">{windows}</g>
        <rect x="0" y="286" width="980" height="34" fill="#0d0720" />

        {/* 가로등 불빛과 바닥에 고인 빛 */}
        <g className="jazz-banner__lamp">
          <path d="M752 170 L768 170 L842 290 L678 290 Z" fill="url(#jazz-cone)" />
          <ellipse cx="760" cy="290" rx="86" ry="8" fill="#fde68a" opacity="0.28" />
          <circle className="jazz-banner__glow" cx="760" cy="159" r="48" fill="url(#jazz-glow)" />
          <use href="#jazz-lamp" x="760" />
        </g>
        <g className="jazz-banner__lamp jazz-banner__lamp--second">
          <path d="M902 170 L918 170 L992 290 L828 290 Z" fill="url(#jazz-cone)" />
          <ellipse cx="910" cy="290" rx="86" ry="8" fill="#fde68a" opacity="0.28" />
          <circle className="jazz-banner__glow" cx="910" cy="159" r="48" fill="url(#jazz-glow)" />
          <use href="#jazz-lamp" x="910" />
        </g>
      </svg>

      <div className="jazz-banner__text">
        <p className="jazz-banner__eyebrow">Starlight Jazz</p>
        <h2>별빛 아래, 나만의 리듬으로 코딩하기</h2>
        <p>
          빠르지 않아도 괜찮아요. 한 줄씩 박자를 맞추다 보면 어느새 코드가 하나의 곡이 됩니다. 오늘 밤은 한 문제로 시작해
          봐요.
        </p>
        <Link to="/problems" className="jazz-banner__link">
          오늘의 문제 풀기
        </Link>
      </div>

      <div className="jazz-banner__keys" aria-hidden="true" />
    </section>
  );
}

export default JazzBanner;
