// 로고 아이콘에 씌우는 작은 산타 모자
function WinterHat() {
  return (
    <svg className="winter-hat" viewBox="0 0 40 32" aria-hidden="true">
      <path d="M5 24 C8 12 16 4 27 4 C31 4 34 8 35 13 C30 10 26 11 23 15 C21 18 20 21 20 24 Z" fill="#e11d48" />
      <path d="M8 21 C10 14 16 8 24 7" stroke="#fb7185" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      <rect x="2" y="22" width="22" height="7" rx="3.5" fill="#ffffff" />
      <circle cx="35" cy="15" r="4.2" fill="#ffffff" />
    </svg>
  );
}

export default WinterHat;
