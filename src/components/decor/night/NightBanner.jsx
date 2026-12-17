import { Link } from "react-router";

// 배너 하늘에 박힌 작은 별 위치(왼쪽 %, 위쪽 %, 깜빡임 지연 초)
const STARS = [
  [6, 14, 0], [14, 38, 1.2], [22, 9, 2.4], [31, 26, 0.6], [39, 12, 1.8],
  [47, 34, 3], [55, 8, 0.9], [61, 22, 2.1], [68, 40, 1.5], [74, 10, 2.7],
  [82, 30, 0.3], [90, 16, 1.1], [95, 42, 2.2], [3, 46, 1.6], [27, 50, 2.9],
];

// 바다에서 천천히 떠오르는 빛 조각(왼쪽 %, 지연 초, 걸리는 초)
const LIGHTS = [
  [12, 0, 9], [24, 3, 11], [37, 6, 10], [50, 1.5, 12],
  [58, 4.5, 9.5], [66, 7, 11], [8, 5.5, 10.5], [44, 8.5, 9],
];

// 일기장에 적히는 오늘의 공부 기록
const DIARY_LINES = [
  "투 포인터를 드디어 이해했다",
  "틀린 테스트케이스도 적어 두기",
  "내일은 조금 더 천천히 읽기",
];

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

// 메인 화면 맨 위에 보이는 night 테마 배너
// 밤바다 위 초승달과 오늘 날짜가 적힌 일기장으로 오늘의 풀이를 기록하자고 권한다
function NightBanner() {
  const today = new Date();
  const dateText = `${today.getMonth() + 1}월 ${today.getDate()}일`;
  const weekdayText = WEEKDAYS[today.getDay()];

  return (
    <section className="night-banner" aria-label="사라지는 밤 테마 안내">
      <div className="night-banner__scene" aria-hidden="true">
        {STARS.map((star) => (
          <span
            key={`${star[0]}-${star[1]}`}
            className="night-banner__star"
            style={{ left: `${star[0]}%`, top: `${star[1]}%`, animationDelay: `${star[2]}s` }}
          />
        ))}

        <div className="night-banner__moon" />

        <div className="night-banner__sea">
          <span className="night-banner__path" />
          <span className="night-banner__wave night-banner__wave--one" />
          <span className="night-banner__wave night-banner__wave--two" />
          <span className="night-banner__wave night-banner__wave--three" />
        </div>

        {LIGHTS.map((light) => (
          <span
            key={light[0]}
            className="night-banner__light"
            style={{ left: `${light[0]}%`, animationDelay: `${light[1]}s`, animationDuration: `${light[2]}s` }}
          />
        ))}
      </div>

      <div className="night-banner__content">
        <p className="night-banner__eyebrow">Vanishing Night</p>
        <h2 className="night-banner__title">
          오늘 배운 것을,
          <br />
          오늘의 일기로 남겨요
        </h2>
        <p className="night-banner__text">
          밤이 지나면 흐려지는 기억도 적어 두면 내일의 내가 다시 읽을 수 있어요. 오늘 푼 문제와 막혔던 순간을 한 줄씩
          기록해 보세요.
        </p>
        <Link to="/community/write" className="night-banner__cta">
          오늘의 풀이 기록하기
        </Link>
      </div>

      <div className="night-banner__diary">
        <span className="night-banner__ribbon" aria-hidden="true" />
        <p className="night-banner__date">
          <strong>{dateText}</strong>
          <span>{weekdayText}</span>
        </p>
        <ul className="night-banner__lines">
          {DIARY_LINES.map((line, index) => (
            <li key={line} style={{ animationDelay: `${index * 1.6}s` }}>
              {line}
            </li>
          ))}
        </ul>
        <p className="night-banner__sign">잊지 않도록, 오늘도.</p>
      </div>
    </section>
  );
}

export default NightBanner;
