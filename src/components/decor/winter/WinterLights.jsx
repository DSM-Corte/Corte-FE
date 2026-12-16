// 헤더 아래에 매달린 크리스마스 전구 줄
const BULB_COLORS = ["red", "gold", "green", "blue"];
const BULB_COUNT = 40;

function WinterLights() {
  const bulbs = [];

  for (let index = 0; index < BULB_COUNT; index += 1) {
    bulbs.push(
      <span
        key={index}
        className={`winter-lights__bulb winter-lights__bulb--${BULB_COLORS[index % BULB_COLORS.length]}`}
        style={{ left: `${index * 80 + 40}px`, animationDelay: `${(index % 7) * 0.35}s` }}
      />,
    );
  }

  return (
    <div className="winter-lights" aria-hidden="true">
      {bulbs}
    </div>
  );
}

export default WinterLights;
