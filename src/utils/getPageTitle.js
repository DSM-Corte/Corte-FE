// 주소에 맞는 브라우저 탭 제목을 정한다. 위에서부터 먼저 맞는 것을 쓴다
const PAGE_TITLES = [
  [/^\/$/, ""],
  [/^\/login$/, "로그인"],
  [/^\/signup$/, "회원가입"],
  [/^\/problems$/, "문제 목록"],
  [/^\/problems\/[^/]+\/submit$/, "코드 제출"],
  [/^\/problems\/[^/]+\/submissions$/, "문제 제출 기록"],
  [/^\/problems\/[^/]+$/, "문제"],
  [/^\/submissions\/[^/]+$/, "제출 상세"],
  [/^\/submissions$/, "제출 기록"],
  [/^\/problem-sets\/new$/, "문제집 만들기"],
  [/^\/problem-sets$/, "문제집"],
  [/^\/code-review\/new$/, "코드 리뷰 요청"],
  [/^\/code-review\/[^/]+$/, "코드 리뷰"],
  [/^\/code-review$/, "코드 리뷰"],
  [/^\/community\/write$/, "글쓰기"],
  [/^\/community\/posts\/[^/]+\/edit$/, "글 수정"],
  [/^\/community\/posts\/[^/]+$/, "게시글"],
  [/^\/community$/, "커뮤니티"],
  [/^\/leaderboard$/, "리더보드"],
  [/^\/mypage$/, "마이페이지"],
  [/^\/users\/[^/]+$/, "프로필"],
  [/^\/admin/, "관리자"],
];

export function getPageTitle(pathname) {
  for (const [pattern, title] of PAGE_TITLES) {
    if (pattern.test(pathname)) {
      return title ? `${title} - CORTE` : "CORTE";
    }
  }

  return "페이지를 찾을 수 없음 - CORTE";
}
