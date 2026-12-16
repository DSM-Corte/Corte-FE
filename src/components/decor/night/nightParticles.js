// 이 테마의 화면 전체 효과. DecorCanvas가 매 프레임 부른다
// createParticles(width, height): 처음과 창 크기가 바뀔 때 입자 배열을 만든다
// updateParticles(particles, { width, height, time }): 입자를 움직인다
// drawParticles(context, particles, { width, height, isDark, time }): 입자를 그린다

// 빛 조각 색. 다크는 밝은 파스텔, 라이트는 밝은 배경에서도 보이게 조금 진한 색
const DARK_COLORS = ["196, 181, 253", "251, 207, 232", "255, 244, 222"];
const LIGHT_COLORS = ["139, 92, 246", "219, 39, 119", "190, 130, 70"];

function random(min, max) {
  return min + Math.random() * (max - min);
}

// 화면 아래에서 새로 떠오를 빛 조각 하나를 만든다
function createLight(width, height, startAnywhere) {
  return {
    kind: "light",
    x: random(0, width),
    y: startAnywhere ? random(0, height) : height + random(10, 60),
    radius: random(1.2, 3.2),
    speed: random(0.15, 0.45),
    swayAngle: random(0, Math.PI * 2),
    swaySpeed: random(0.006, 0.016),
    swayWidth: random(0.2, 0.6),
    flickerAngle: random(0, Math.PI * 2),
    flickerSpeed: random(0.02, 0.05),
    color: Math.floor(random(0, 3)),
  };
}

// 움직이지 않고 천천히 깜빡이는 먼 별 하나를 만든다
function createStar(width, height) {
  return {
    kind: "star",
    x: random(0, width),
    y: random(0, height * 0.6),
    radius: random(0.4, 1),
    flickerAngle: random(0, Math.PI * 2),
    flickerSpeed: random(0.01, 0.03),
  };
}

export function createParticles(width, height) {
  const particles = [];
  // 화면이 좁으면 개수를 줄인다
  const lightCount = width < 768 ? 35 : 55;
  const starCount = width < 768 ? 20 : 40;

  for (let i = 0; i < lightCount; i += 1) {
    particles.push(createLight(width, height, true));
  }

  for (let i = 0; i < starCount; i += 1) {
    particles.push(createStar(width, height));
  }

  return particles;
}

export function updateParticles(particles, { width, height }) {
  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];
    particle.flickerAngle += particle.flickerSpeed;

    if (particle.kind !== "light") {
      continue;
    }

    // 위로 천천히 떠오르며 좌우로 살짝 흔들린다
    particle.swayAngle += particle.swaySpeed;
    particle.y -= particle.speed;
    particle.x += Math.sin(particle.swayAngle) * particle.swayWidth;

    // 화면 위로 사라지면 아래에서 다시 떠오른다
    if (particle.y < -20) {
      particles[i] = createLight(width, height, false);
    }
  }
}

export function drawParticles(context, particles, { isDark }) {
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
  // 라이트 테마에서는 글자를 가리지 않게 더 옅게 그린다
  const maxAlpha = isDark ? 0.85 : 0.4;

  for (let i = 0; i < particles.length; i += 1) {
    const particle = particles[i];
    // 0.5 ~ 1 사이로 밝기가 천천히 바뀐다
    const flicker = 0.75 + Math.sin(particle.flickerAngle) * 0.25;

    if (particle.kind === "star") {
      context.fillStyle = isDark
        ? `rgba(255, 255, 255, ${0.5 * flicker})`
        : `rgba(109, 40, 217, ${0.22 * flicker})`;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
      continue;
    }

    const color = colors[particle.color];
    const alpha = maxAlpha * flicker;
    const glowRadius = particle.radius * 5;

    // 가운데는 밝고 바깥으로 갈수록 투명해지는 빛
    const glow = context.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, glowRadius);
    glow.addColorStop(0, `rgba(${color}, ${alpha})`);
    glow.addColorStop(0.25, `rgba(${color}, ${alpha * 0.45})`);
    glow.addColorStop(1, `rgba(${color}, 0)`);
    context.fillStyle = glow;
    context.beginPath();
    context.arc(particle.x, particle.y, glowRadius, 0, Math.PI * 2);
    context.fill();
  }
}
