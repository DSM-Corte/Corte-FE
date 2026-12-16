// 겨울 테마의 화면 전체 효과: 천천히 내리는 눈송이
// DecorCanvas가 매 프레임 부른다
// createParticles(width, height): 처음과 창 크기가 바뀔 때 입자 배열을 만든다
// updateParticles(particles, { width, height, time }): 입자를 움직인다
// drawParticles(context, particles, { width, height, isDark, time }): 입자를 그린다

const MAX_FLAKES = 140;
// 크고 흐릿한 눈송이(보케)는 몇 개만 섞는다
const BOKEH_COUNT = 6;

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createFlake(width, height, isBokeh) {
  const radius = isBokeh ? randomBetween(6, 11) : randomBetween(1, 3.6);

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    radius,
    // 큰 눈송이일수록 조금 더 빨리 떨어진다
    speed: isBokeh ? randomBetween(0.25, 0.45) : 0.3 + radius * 0.22,
    // 좌우로 흔들리는 폭과 박자
    drift: randomBetween(0.3, 1.1),
    phase: Math.random() * Math.PI * 2,
    alpha: isBokeh ? randomBetween(0.12, 0.22) : randomBetween(0.45, 0.95),
    isBokeh,
  };
}

export function createParticles(width, height) {
  const particles = [];
  const count = Math.min(MAX_FLAKES, Math.round(width / 11));

  for (let index = 0; index < count; index += 1) {
    particles.push(createFlake(width, height, false));
  }

  for (let index = 0; index < BOKEH_COUNT; index += 1) {
    particles.push(createFlake(width, height, true));
  }

  return particles;
}

export function updateParticles(particles, { width, height, time }) {
  for (const flake of particles) {
    flake.y += flake.speed;
    flake.x += Math.sin(time * 0.012 + flake.phase) * flake.drift * 0.5;

    // 바닥 아래로 나가면 위에서 다시 내린다
    if (flake.y - flake.radius > height) {
      flake.y = -flake.radius * 2;
      flake.x = Math.random() * width;
    }

    // 옆으로 나가면 반대쪽에서 들어온다
    if (flake.x < -flake.radius) {
      flake.x = width + flake.radius;
    } else if (flake.x > width + flake.radius) {
      flake.x = -flake.radius;
    }
  }
}

export function drawParticles(context, particles, { isDark }) {
  // 밝은 화면에서는 흰 눈이 안 보이므로 옅은 하늘색으로 그린다
  const color = isDark ? "255, 255, 255" : "147, 180, 230";

  for (const flake of particles) {
    if (flake.isBokeh) {
      // 가장자리로 갈수록 흐려지는 큰 눈송이
      const glow = context.createRadialGradient(flake.x, flake.y, 0, flake.x, flake.y, flake.radius);
      glow.addColorStop(0, `rgba(${color}, ${flake.alpha})`);
      glow.addColorStop(1, `rgba(${color}, 0)`);
      context.fillStyle = glow;
    } else {
      context.fillStyle = `rgba(${color}, ${flake.alpha})`;
    }

    context.beginPath();
    context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    context.fill();
  }
}
