import { Link } from "react-router";

// 오늘부터 목표 날짜까지 남은 날 수
function getDaysUntil(month, day) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let target = new Date(today.getFullYear(), month, day);

  if (target < today) {
    target = new Date(today.getFullYear() + 1, month, day);
  }

  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

// 크리스마스 전에는 크리스마스까지, 지나면 새해까지 남은 날을 보여준다
function getCountdown() {
  const today = new Date();
  const month = today.getMonth();
  const date = today.getDate();

  if (month === 11 && date === 25) {
    return { label: "메리 크리스마스", value: "오늘!" };
  }

  if (month === 0 && date === 1) {
    return { label: "새해 복 많이 받으세요", value: "오늘!" };
  }

  if (month === 11 && date < 25) {
    return { label: "크리스마스까지", value: `D-${getDaysUntil(11, 25)}` };
  }

  return { label: "새해까지", value: `D-${getDaysUntil(0, 1)}` };
}

// 트리 장식 공. 반짝이는 박자를 조금씩 다르게 준다
const ORNAMENTS = [
  { x: 60, y: 46, r: 3.6, color: "#f87171" },
  { x: 82, y: 56, r: 3.4, color: "#fde047" },
  { x: 48, y: 82, r: 4, color: "#93c5fd" },
  { x: 74, y: 90, r: 4, color: "#f87171" },
  { x: 96, y: 84, r: 3.6, color: "#f9a8d4" },
  { x: 38, y: 122, r: 4.4, color: "#fde047" },
  { x: 64, y: 128, r: 4.6, color: "#93c5fd" },
  { x: 92, y: 120, r: 4.4, color: "#f87171" },
  { x: 112, y: 130, r: 4, color: "#fde047" },
];

function WinterBanner() {
  const countdown = getCountdown();
  const ornaments = [];

  for (let index = 0; index < ORNAMENTS.length; index += 1) {
    const ornament = ORNAMENTS[index];

    ornaments.push(
      <circle
        key={index}
        className="winter-banner__ornament"
        cx={ornament.x}
        cy={ornament.y}
        r={ornament.r}
        fill={ornament.color}
        style={{ animationDelay: `${(index % 4) * 0.6}s` }}
      />,
    );
  }

  return (
    <section className="winter-banner" aria-label="겨울 시즌 안내">
      <div className="winter-banner__stars" aria-hidden="true" />
      <div className="winter-banner__moon" aria-hidden="true" />
      <div className="winter-banner__text">
        <p className="winter-banner__eyebrow">Winter Season</p>
        <h2>Merry Christmas & Happy Coding</h2>
        <p>올해 마지막 문제까지 따뜻하게 풀어 봐요. 한 문제씩 쌓인 기록이 내년의 실력이 됩니다.</p>
        <Link to="/problems" className="winter-banner__link">
          오늘의 문제 풀기
        </Link>
      </div>
      <div className="winter-banner__scene">
        <div className="winter-banner__countdown">
          <span>{countdown.label}</span>
          <strong>{countdown.value}</strong>
        </div>
        <svg className="winter-banner__tree" viewBox="0 0 140 164" aria-hidden="true">
          <defs>
            <linearGradient id="winter-tree-leaf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#22c55e" />
              <stop offset="1" stopColor="#14532d" />
            </linearGradient>
          </defs>
          {/* 별 뒤의 은은한 빛 */}
          <circle className="winter-banner__star-glow" cx="70" cy="14" r="16" fill="#fde68a" />
          {/* 아래 층부터 겹쳐 그린다 */}
          <path d="M70 70 L128 140 H12 Z" fill="url(#winter-tree-leaf)" />
          <path d="M70 38 L114 100 H26 Z" fill="url(#winter-tree-leaf)" />
          <path d="M70 18 L102 64 H38 Z" fill="url(#winter-tree-leaf)" />
          {/* 가지 끝에 쌓인 눈 */}
          <path d="M38 64 Q44 59 50 63 Q56 58 62 63 Q68 58 74 63 Q80 58 86 63 Q92 58 98 63 L102 64 Z" fill="#f8fafc" />
          <path d="M26 100 Q33 94 40 99 Q48 93 56 99 Q64 93 72 99 Q80 93 88 99 Q96 93 104 99 Q110 95 114 100 Z" fill="#f8fafc" />
          <path d="M12 140 Q20 133 28 139 Q38 132 48 139 Q58 132 68 139 Q78 132 88 139 Q98 132 108 139 Q118 133 128 140 Z" fill="#f8fafc" />
          {/* 금빛 가랜드 */}
          <path d="M50 50 Q72 60 90 48" className="winter-banner__garland" />
          <path d="M38 88 Q70 102 104 84" className="winter-banner__garland" />
          <path d="M26 128 Q70 142 116 122" className="winter-banner__garland" />
          {ornaments}
          <path
            d="M70 4 L72.5 10.6 L79.5 10.9 L74 15.3 L75.9 22.1 L70 18.2 L64.1 22.1 L66 15.3 L60.5 10.9 L67.5 10.6 Z"
            fill="#facc15"
          />
          <rect x="62" y="140" width="16" height="12" rx="2" fill="#7c2d12" />
          {/* 트리 아래 선물 상자 */}
          <rect x="22" y="144" width="24" height="18" rx="2" fill="#dc2626" />
          <rect x="32" y="144" width="4" height="18" fill="#fde68a" />
          <rect x="22" y="151" width="24" height="4" fill="#fde68a" />
          <rect x="96" y="148" width="20" height="14" rx="2" fill="#2563eb" />
          <rect x="104" y="148" width="4" height="14" fill="#f8fafc" />
        </svg>
      </div>
      <svg className="winter-banner__ground" viewBox="0 0 980 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 34 C120 14 230 40 360 28 C500 14 600 42 740 26 C840 16 920 24 980 18 V60 H0 Z" fill="#c7d7f0" opacity="0.55" />
        <path d="M0 44 C140 30 260 52 420 40 C560 30 680 50 820 38 C900 32 950 36 980 34 V60 H0 Z" fill="#f1f5fb" />
      </svg>
    </section>
  );
}

export default WinterBanner;
