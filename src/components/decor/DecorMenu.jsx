import { useEffect, useRef, useState } from "react";
import { DECOR_OPTIONS } from "./decorThemes";

// 헤더에서 꾸미기 테마를 고르는 버튼과 메뉴
function DecorMenu({ decor, onChangeDecor }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  // 메뉴 밖을 누르거나 Esc를 누르면 닫는다
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handleClick(event) {
      if (!menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current.focus();
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleSelect(value) {
    onChangeDecor(value);
    setIsOpen(false);
    buttonRef.current.focus();
  }

  return (
    <div className="decor-menu" ref={menuRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`decor-menu__button ${decor !== "none" ? "is-on" : ""}`.trim()}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="꾸미기 테마 고르기"
        aria-haspopup="true"
        aria-expanded={isOpen}
        title="꾸미기 테마"
      >
        <svg aria-hidden="true" className="header__icon" fill="none" viewBox="0 0 24 24">
          <path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z" />
          <path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
        </svg>
      </button>

      {isOpen && (
        <div className="decor-menu__panel" role="menu" aria-label="꾸미기 테마">
          <p className="decor-menu__title">꾸미기 테마</p>
          {DECOR_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={decor === option.value}
              className={`decor-menu__option ${decor === option.value ? "is-selected" : ""}`.trim()}
              onClick={() => handleSelect(option.value)}
            >
              <span className="decor-menu__swatch" style={{ background: option.swatch }} />
              <span className="decor-menu__text">
                <strong>{option.label}</strong>
                <small>{option.description}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default DecorMenu;
