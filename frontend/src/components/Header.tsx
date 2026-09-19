import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { enabled, setEnabled } = useFinance();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="site-header">
      <div className="site-header__menu" ref={menuRef}>
        <button
          type="button"
          className="burger"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        {menuOpen && (
          <nav className="menu-dropdown">
            <Link to="/" className="menu-dropdown__item" onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            <Link to="/reports" className="menu-dropdown__item" onClick={() => setMenuOpen(false)}>
              Reports
            </Link>
            <div className="menu-dropdown__item menu-dropdown__item--toggle">
              <span>Finance</span>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  aria-label="Toggle finance tracking"
                />
                <span className="switch__track" />
              </label>
            </div>
          </nav>
        )}
      </div>

      <Link to="/" className="site-header__title">
        🍺 Beer Tracker
      </Link>

      <div className="site-header__spacer" />
    </header>
  );
}
