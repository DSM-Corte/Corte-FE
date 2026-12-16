import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { isAdmin, isAuthenticated, logout } from "../../api/AuthApi";
import Logo from "../common/Logo";
import DecorMenu from "../decor/DecorMenu";
import WinterHat from "../decor/winter/WinterHat";
import WinterLights from "../decor/winter/WinterLights";

function Header({ theme = "light", onToggleTheme, decor = "none", onChangeDecor }) {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(() => isAuthenticated());
  // 좁은 화면에서 메뉴 버튼으로 여닫는 메뉴 상태
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const userLink = isLoggedIn ? "/mypage" : "/login";
  const userLabel = isLoggedIn ? "마이페이지" : "로그인";
  const isDarkTheme = theme === "dark";

  function closeMenu() {
    setIsMenuOpen(false);
  }

  async function handleLogout() {
    closeMenu();
    await logout();
    setIsLoggedIn(false);
    navigate("/", { replace: true });
  }

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__logo" aria-label="CORTE 홈">
          <Logo size="small" />
          {decor === "winter" && <WinterHat />}
        </Link>

        <nav
          id="header-nav"
          className={`header__nav ${isMenuOpen ? "header__nav--open" : ""}`.trim()}
          onClick={closeMenu}
        >
          <NavLink
            to="/problems"
            className={({ isActive }) =>
              `header__link ${isActive ? "header__link--active" : ""}`.trim()
            }
          >
            문제 리스트
          </NavLink>
          <NavLink
            to="/problem-sets"
            className={({ isActive }) =>
              `header__link ${isActive ? "header__link--active" : ""}`.trim()
            }
          >
            문제집
          </NavLink>
          <NavLink
            to="/code-review"
            className={({ isActive }) =>
              `header__link ${isActive ? "header__link--active" : ""}`.trim()
            }
          >
            코드 리뷰
          </NavLink>
          <NavLink
            to="/leaderboard"
            className={({ isActive }) =>
              `header__link ${isActive ? "header__link--active" : ""}`.trim()
            }
          >
            리더보드
          </NavLink>
          <NavLink
            to="/community"
            className={({ isActive }) =>
              `header__link ${isActive ? "header__link--active" : ""}`.trim()
            }
          >
            커뮤니티
          </NavLink>
          {isLoggedIn && isAdmin() && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `header__link ${isActive ? "header__link--active" : ""}`.trim()
              }
            >
              관리자
            </NavLink>
          )}
          {isLoggedIn && (
            <button
              type="button"
              className="header__nav-logout"
              onClick={handleLogout}
            >
              로그아웃
            </button>
          )}
        </nav>

        <div className="header__auth">
          <DecorMenu decor={decor} onChangeDecor={onChangeDecor} />
          <button
            type="button"
            className="header__theme-button"
            onClick={onToggleTheme}
            aria-label={isDarkTheme ? "라이트 모드로 변경" : "다크 모드로 변경"}
            title={isDarkTheme ? "라이트 모드" : "다크 모드"}
          >
            <svg
              aria-hidden="true"
              className="header__icon"
              fill="none"
              viewBox="0 0 24 24"
            >
              {isDarkTheme ? (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </>
              ) : (
                <path d="M21 14.7A8 8 0 0 1 9.3 3 7 7 0 1 0 21 14.7z" />
              )}
            </svg>
          </button>
          <Link to={userLink} className="header__icon-link" aria-label={userLabel}>
            <svg
              aria-hidden="true"
              className="header__icon"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.7-4 4.4-6 8-6s6.3 2 8 6" />
            </svg>
          </Link>
          {isLoggedIn && (
            <button
              type="button"
              className="header__logout-button"
              onClick={handleLogout}
            >
              로그아웃
            </button>
          )}
          <button
            type="button"
            className="header__menu-button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={isMenuOpen}
            aria-controls="header-nav"
          >
            <svg
              aria-hidden="true"
              className="header__icon"
              fill="none"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
      {decor === "winter" && <WinterLights />}
    </header>
  );
}

export default Header;
