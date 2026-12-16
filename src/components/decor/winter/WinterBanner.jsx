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

function WinterBanner() {
  const countdown = getCountdown();

  return (
    <section className="winter-banner" aria-label="겨울 시즌 안내">
      <div className="winter-banner__stars" aria-hidden="true" />
      <div className="winter-banner__text">
        <p className="winter-banner__eyebrow">Winter Season</p>
        <h2>Merry Christmas & Happy Coding</h2>
        <p>올해 마지막 문제까지 따뜻하게 풀어 봐요. 한 문제씩 쌓인 기록이 내년의 실력이 됩니다.</p>
        <Link to="/problems" className="winter-banner__link">
          오늘의 문제 풀기
        </Link>
      </div>
      <div className="winter-banner__countdown">
        <span>{countdown.label}</span>
        <strong>{countdown.value}</strong>
      </div>
      <svg className="winter-banner__tree" viewBox="0 0 120 150" aria-hidden="true">
        <path d="M60 8 L92 56 H76 L102 94 H82 L112 134 H8 L38 94 H18 L44 56 H28 Z" fill="#166534" />
        <path d="M60 8 L92 56 H76 L102 94 H82 L112 134 H60 Z" fill="#14532d" />
        <rect x="52" y="134" width="16" height="14" rx="2" fill="#78350f" />
        <path d="M60 0 L63 7 L70 7 L64 11 L66 18 L60 14 L54 18 L56 11 L50 7 L57 7 Z" fill="#facc15" />
        <circle className="winter-banner__ornament" cx="48" cy="48" r="4" fill="#ef4444" />
        <circle className="winter-banner__ornament" cx="70" cy="62" r="4" fill="#facc15" />
        <circle className="winter-banner__ornament" cx="40" cy="86" r="4.5" fill="#60a5fa" />
        <circle className="winter-banner__ornament" cx="78" cy="98" r="4.5" fill="#ef4444" />
        <circle className="winter-banner__ornament" cx="56" cy="112" r="5" fill="#facc15" />
        <circle className="winter-banner__ornament" cx="30" cy="124" r="5" fill="#f472b6" />
        <circle className="winter-banner__ornament" cx="92" cy="124" r="5" fill="#60a5fa" />
      </svg>
      <div className="winter-banner__ground" aria-hidden="true" />
    </section>
  );
}

export default WinterBanner;
