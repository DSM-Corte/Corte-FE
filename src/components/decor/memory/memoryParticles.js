// 이 테마의 화면 전체 효과. DecorCanvas가 매 프레임 부른다
// 귤색, 하늘색, 흰색 기억 조각이 천천히 떠다니다가 흐려지며 사라지고 다른 곳에서 다시 생긴다

// 색 종류별 RGB 값. 라이트 화면은 배경이 밝아 조금 더 진한 색을 쓴다
const DARK_COLORS = {
  orange: "251, 146, 60",
  blue: "147, 197, 253",
  white: "241, 245, 249",
};

const LIGHT_COLORS = {
  orange: "234, 88, 12",
  blue: "59, 130, 246",
  white: "100, 116, 139",
};

// 조각 하나를 무작위로 만든다. 처음 만들 때는 수명 중간부터 시작해 한꺼번에 생기지 않게 한다
function createParticle(width, height, isFirst) {
  const colorRoll = Math.random();
  let color = "blue";

  if (colorRoll < 0.42) {
    color = "orange";
  } else if (colorRoll > 0.85) {
    color = "white";
  }

  const life = 600 + Math.random() * 600;

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: 3 + Math.random() * 6,
    // 절반은 둥근 네모, 절반은 점
    isSquare: Math.random() < 0.5,
    color,
    // 옆으로 흐르면서 조금씩 위로 떠오른다
    speedX: 0.08 + Math.random() * 0.22,
    speedY: -0.04 - Math.random() * 0.14,
    angle: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.006,
    sway: Math.random() * Math.PI * 2,
    age: isFirst ? Math.random() * life : 0,
    life,
  };
}

export function createParticles(width, height) {
  // 화면 넓이에 맞춰 30~50개만 만든다
  let count = Math.round((width * height) / 30000);

  if (count < 30) {
    count = 30;
  }

  if (count > 50) {
    count = 50;
  }

  const particles = [];

  for (let i = 0; i < count; i += 1) {
    particles.push(createParticle(width, height, true));
  }

  return particles;
}

export function updateParticles(particles, { width, height, time }) {
  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];

    particle.age += 1;
    particle.x += particle.speedX + Math.sin(time * 0.01 + particle.sway) * 0.12;
    particle.y += particle.speedY;
    particle.angle += particle.spin;

    // 수명이 끝나면 다른 자리에서 새 조각으로 다시 태어난다
    if (particle.age > particle.life) {
      particles[i] = createParticle(width, height, false);
      continue;
    }

    // 화면 밖으로 나가면 반대쪽에서 다시 들어온다
    if (particle.x > width + 20) {
      particle.x = -20;
    }

    if (particle.y < -20) {
      particle.y = height + 20;
    }
  }
}

// 가운데를 기준으로 조각 모양 하나를 채워 그린다
function fillShape(context, isSquare, size) {
  context.beginPath();

  if (isSquare) {
    context.roundRect(-size / 2, -size / 2, size, size, size * 0.3);
  } else {
    context.arc(0, 0, size / 2, 0, Math.PI * 2);
  }

  context.fill();
}

export function drawParticles(context, particles, { isDark }) {
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
  const maxAlpha = isDark ? 0.55 : 0.32;

  for (const particle of particles) {
    const progress = particle.age / particle.life;
    let alpha = maxAlpha;
    let scale = 1;
    let blur = 0;

    if (progress < 0.2) {
      // 처음 20%: 천천히 나타난다
      alpha = maxAlpha * (progress / 0.2);
    } else if (progress > 0.65) {
      // 마지막 35%: 작아지고 흐려지며 사라진다
      blur = (progress - 0.65) / 0.35;
      alpha = maxAlpha * (1 - blur);
      scale = 1 - blur * 0.6;
    }

    if (alpha <= 0.01) {
      continue;
    }

    const size = particle.size * scale;
    const rgb = colors[particle.color];

    context.save();
    context.translate(particle.x, particle.y);
    context.rotate(particle.angle);

    // 흐려지는 동안 바깥에 옅은 테두리를 겹쳐 번지는 느낌을 낸다
    if (blur > 0) {
      context.fillStyle = `rgba(${rgb}, ${alpha * 0.25 * blur})`;

      for (let ring = 1; ring <= 2; ring += 1) {
        fillShape(context, particle.isSquare, size + ring * 4 * blur);
      }
    }

    context.fillStyle = `rgba(${rgb}, ${alpha})`;
    fillShape(context, particle.isSquare, size);
    context.restore();
  }
}
