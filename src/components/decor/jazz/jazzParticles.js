// 별빛 재즈 테마의 화면 전체 효과. DecorCanvas가 매 프레임 부른다
// 화면 위쪽에 반짝이는 별, 가끔 지나가는 별똥별, 천천히 떠오르는 음표를 그린다
// 글을 읽는 데 방해되지 않게 작고 흐리게 그린다

// 별똥별이 한 번 지나가는 프레임 수
const SHOOTING_LIFE = 55;

// 별똥별이 다시 나오기까지 기다리는 시점(초당 60프레임 기준 8~12초 뒤)
function getNextShootingTime(time) {
  return time + 480 + Math.floor(Math.random() * 240);
}

function createStar(width, height) {
  // 난수 두 개를 곱하면 작은 값이 많이 나와 별이 화면 위쪽에 모인다
  const heightRate = Math.random() * Math.random();
  const colorRoll = Math.random();
  let color = "white";

  if (colorRoll < 0.1) {
    color = "gold";
  } else if (colorRoll < 0.18) {
    color = "lavender";
  }

  return {
    type: "star",
    x: Math.random() * width,
    y: heightRate * height * 0.8,
    size: 0.5 + Math.random() * 1.1,
    color,
    phase: Math.random() * Math.PI * 2,
    speed: 0.01 + Math.random() * 0.03,
  };
}

function createNote(width, height) {
  const x = Math.random() * width;

  return {
    type: "note",
    x,
    baseX: x,
    y: height * (0.3 + Math.random() * 0.7),
    size: 7 + Math.random() * 5,
    rise: 0.12 + Math.random() * 0.15,
    phase: Math.random() * Math.PI * 2,
    double: Math.random() < 0.4,
  };
}

export function createParticles(width, height) {
  const particles = [];
  // 화면 넓이에 맞춰 별 수를 정하되 너무 많아지지 않게 막는다
  let starCount = Math.floor((width * height) / 9000);

  if (starCount > 150) {
    starCount = 150;
  }

  for (let i = 0; i < starCount; i += 1) {
    particles.push(createStar(width, height));
  }

  for (let i = 0; i < 5; i += 1) {
    particles.push(createNote(width, height));
  }

  // 별똥별은 하나만 두고 시간이 되면 다시 쓴다
  particles.push({
    type: "shooting",
    active: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 0,
    nextTime: 180 + Math.floor(Math.random() * 240),
  });

  return particles;
}

export function updateParticles(particles, { width, height, time }) {
  for (const particle of particles) {
    if (particle.type === "note") {
      particle.y -= particle.rise;
      particle.x = particle.baseX + Math.sin(time * 0.01 + particle.phase) * 14;

      // 화면 위로 사라지면 아래에서 다시 떠오른다
      if (particle.y < -30) {
        particle.y = height + 30;
        particle.baseX = Math.random() * width;
      }
    }

    if (particle.type === "shooting") {
      if (particle.active) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 1;

        if (particle.life <= 0) {
          particle.active = false;
          particle.nextTime = getNextShootingTime(time);
        }
      } else if (time >= particle.nextTime) {
        // 화면 위쪽 오른편에서 왼쪽 아래로 비스듬히 떨어진다
        particle.active = true;
        particle.x = width * (0.35 + Math.random() * 0.6);
        particle.y = height * Math.random() * 0.25;
        particle.vx = -(6 + Math.random() * 3);
        particle.vy = 2.5 + Math.random() * 1.5;
        particle.life = SHOOTING_LIFE;
      }
    }
  }
}

// 라이트 테마는 진한 보라·금색, 다크 테마는 흰색·금색을 쓴다
function getStarColor(color, isDark) {
  if (color === "gold") {
    return isDark ? "250, 204, 21" : "180, 120, 10";
  }

  if (color === "lavender") {
    return isDark ? "196, 181, 253" : "124, 58, 237";
  }

  return isDark ? "255, 255, 255" : "76, 29, 149";
}

function drawStar(context, star, isDark, time) {
  // 0~1 사이를 오가며 별마다 다른 빠르기로 깜빡인다
  const pulse = (Math.sin(time * star.speed + star.phase) + 1) / 2;
  const maxAlpha = isDark ? 0.85 : 0.38;
  const alpha = (0.15 + pulse * 0.85) * maxAlpha;
  const rgb = getStarColor(star.color, isDark);

  context.fillStyle = `rgba(${rgb}, ${alpha})`;
  context.beginPath();
  context.arc(star.x, star.y, star.size, 0, Math.PI * 2);
  context.fill();

  // 큰 별은 밝아질 때 십자 모양 빛줄기를 더한다
  if (star.size > 1.3 && pulse > 0.6) {
    const length = star.size * 4 * pulse;

    context.strokeStyle = `rgba(${rgb}, ${alpha * 0.6})`;
    context.lineWidth = 0.6;
    context.beginPath();
    context.moveTo(star.x - length, star.y);
    context.lineTo(star.x + length, star.y);
    context.moveTo(star.x, star.y - length);
    context.lineTo(star.x, star.y + length);
    context.stroke();
  }
}

// 음표 머리(기울어진 타원), 기둥, 꼬리를 그린다. double이면 두 음표를 막대로 잇는다
function drawNote(context, note, isDark, height) {
  const size = note.size;
  // 화면 위아래 끝에서는 흐리고 가운데에서 가장 진하다
  let fade = 1 - Math.abs(note.y / height - 0.5) * 2;

  if (fade < 0) {
    fade = 0;
  }

  const alpha = fade * (isDark ? 0.32 : 0.2);
  const color = isDark ? `rgba(250, 214, 120, ${alpha})` : `rgba(109, 40, 217, ${alpha})`;
  const stemX = note.x + size * 0.5;
  const stemTop = note.y - size * 2.2;

  context.fillStyle = color;
  context.strokeStyle = color;
  context.lineWidth = size * 0.14;

  context.beginPath();
  context.ellipse(note.x, note.y, size * 0.55, size * 0.4, -0.35, 0, Math.PI * 2);
  context.fill();

  context.beginPath();
  context.moveTo(stemX, note.y);
  context.lineTo(stemX, stemTop);
  context.stroke();

  if (note.double) {
    const secondX = note.x + size * 1.6;
    const secondY = note.y + size * 0.3;
    const secondStemX = secondX + size * 0.5;

    context.beginPath();
    context.ellipse(secondX, secondY, size * 0.55, size * 0.4, -0.35, 0, Math.PI * 2);
    context.fill();

    context.beginPath();
    context.moveTo(secondStemX, secondY);
    context.lineTo(secondStemX, stemTop + size * 0.3);
    context.stroke();

    // 두 기둥을 잇는 굵은 막대
    context.lineWidth = size * 0.35;
    context.beginPath();
    context.moveTo(stemX, stemTop);
    context.lineTo(secondStemX, stemTop + size * 0.3);
    context.stroke();
    return;
  }

  // 한 음표는 기둥 끝에 휘어진 꼬리를 단다
  context.beginPath();
  context.moveTo(stemX, stemTop);
  context.quadraticCurveTo(stemX + size * 0.9, stemTop + size * 0.6, stemX + size * 0.5, stemTop + size * 1.3);
  context.stroke();
}

function drawShootingStar(context, shooting, isDark) {
  // 남은 수명에 따라 서서히 사라진다
  const alpha = (shooting.life / SHOOTING_LIFE) * (isDark ? 0.9 : 0.5);
  const tailX = shooting.x - shooting.vx * 12;
  const tailY = shooting.y - shooting.vy * 12;
  const gradient = context.createLinearGradient(shooting.x, shooting.y, tailX, tailY);
  const rgb = isDark ? "255, 244, 214" : "120, 60, 200";

  gradient.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  gradient.addColorStop(1, `rgba(${rgb}, 0)`);

  context.strokeStyle = gradient;
  context.lineWidth = 1.6;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(shooting.x, shooting.y);
  context.lineTo(tailX, tailY);
  context.stroke();
  context.lineCap = "butt";
}

export function drawParticles(context, particles, { height, isDark, time }) {
  for (const particle of particles) {
    if (particle.type === "star") {
      drawStar(context, particle, isDark, time);
    } else if (particle.type === "note") {
      drawNote(context, particle, isDark, height);
    } else if (particle.type === "shooting" && particle.active) {
      drawShootingStar(context, particle, isDark);
    }
  }
}
