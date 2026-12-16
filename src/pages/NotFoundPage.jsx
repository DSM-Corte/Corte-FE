import { Link } from "react-router";
import "./NotFoundPage.css";

// 없는 주소로 들어왔을 때 보여주는 안내 화면
function NotFoundPage() {
  return (
    <main className="not-found">
      <p className="not-found__code">404</p>
      <h1 className="not-found__title">페이지를 찾을 수 없습니다</h1>
      <p className="not-found__text">주소가 바뀌었거나 삭제된 페이지입니다.</p>
      <div className="not-found__actions">
        <Link className="not-found__link not-found__link--primary" to="/">
          홈으로
        </Link>
        <Link className="not-found__link" to="/problems">
          문제 목록
        </Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
