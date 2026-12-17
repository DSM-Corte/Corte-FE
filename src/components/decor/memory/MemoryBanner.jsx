import { Link } from "react-router";

// 해변에 흩어진 사진 네 장. image는 memory.css의 사진 색 이름, fading은 지워졌다 돌아오는 사진이다
const PHOTOS = [
  { image: "sunset", caption: "첫 정답", fading: false },
  { image: "ice", caption: "새벽 두 시", fading: true },
  { image: "glow", caption: "다시 푼 문제", fading: false },
  { image: "shore", caption: "그날의 코드", fading: true },
];

// 모래 위 발자국. 뒤로 갈수록 옅어진다
const FOOTPRINTS = [
  { x: 70, y: 262 },
  { x: 104, y: 268 },
  { x: 140, y: 260 },
  { x: 176, y: 267 },
  { x: 214, y: 259 },
  { x: 252, y: 266 },
  { x: 292, y: 258 },
  { x: 332, y: 265 },
];

// 메인 화면 맨 위에 보이는 memory 테마 배너
// 차가운 겨울 바닷가에 흩어진 사진들이 흐려졌다 돌아오며, 기억은 흐려져도 기록은 남는다는 이야기를 한다
function MemoryBanner() {
  return (
    <section className="memory-banner" aria-label="지워지는 기억 테마 안내">
      <svg className="memory-banner__scene" viewBox="0 0 980 280" preserveAspectRatio="none" aria-hidden="true">
        {/* 하늘에 옅게 걸린 구름 줄기 */}
        <path className="memory-scene__cloud" d="M520 46 H760 M600 62 H900 M80 30 H260" />
        {/* 멀리 보이는 낮은 언덕 */}
        <path className="memory-scene__hill" d="M0 190 C120 170 220 182 330 175 C460 166 560 188 700 178 C820 170 900 180 980 172 V200 H0 Z" />
        {/* 얼어붙은 바다 */}
        <rect className="memory-scene__sea" x="0" y="198" width="980" height="50" />
        <line className="memory-scene__horizon" x1="0" y1="198" x2="980" y2="198" />
        <path className="memory-scene__ice" d="M40 212 H260 M320 208 H520 M600 216 H860 M140 228 H420 M520 232 H760" />
        {/* 눈 덮인 모래사장 */}
        <path className="memory-scene__shore" d="M0 244 C160 234 300 252 480 242 C640 234 800 250 980 240 V280 H0 Z" />
        <path className="memory-scene__foam" d="M0 244 C160 234 300 252 480 242 C640 234 800 250 980 240" />
        {FOOTPRINTS.map((step, index) => (
          <ellipse
            key={step.x}
            className="memory-scene__step"
            cx={step.x}
            cy={step.y}
            rx="4"
            ry="2.5"
            style={{ opacity: 0.55 - index * 0.06 }}
          />
        ))}
      </svg>

      <div className="memory-banner__text">
        <p className="memory-banner__eyebrow">Fading Memory</p>
        <h2>잊혀져도, 코드는 기록으로 남아요</h2>
        <p>
          어제 푼 문제가 흐릿해져도 괜찮아요. 고민한 흔적은 풀이 기록에 그대로 남아 있으니까요. 다시 꺼내 보면 그날의
          생각이 또렷하게 돌아옵니다.
        </p>
        <Link to="/submissions" className="memory-banner__link">
          내 풀이 기록 보기
        </Link>
      </div>

      <ul className="memory-banner__photos" aria-hidden="true">
        {PHOTOS.map((photo) => (
          <li key={photo.image} className={`memory-photo${photo.fading ? " memory-photo--fading" : ""}`}>
            <span className={`memory-photo__image memory-photo__image--${photo.image}`} />
            <span className="memory-photo__caption">{photo.caption}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default MemoryBanner;
