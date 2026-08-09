import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';

export default function Header() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className="header">
      <Link to="/" className="brand">
        <span className="pokeball" aria-hidden="true" />
        POKEDEX
      </Link>

      <div className="header-actions">
        <button
          className="theme-toggle"
          onClick={toggle}
          aria-label="Cambiar tema"
          title="Cambiar tema"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        <Link to="/historial" className="link">
          Ver historial
        </Link>

        <Link to="/historial" className="history-toggle" aria-label="Ver historial" title="Ver historial">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <polyline points="12 7 12 12 15.5 14" />
          </svg>
        </Link>

        <div className="user-menu" ref={ref}>
          <button className="user-btn" onClick={() => setOpen((o) => !o)}>
            <span className="avatar">{user?.name?.[0]?.toUpperCase()}</span>
            {user?.name}
            <span className={`caret ${open ? 'up' : ''}`}>▾</span>
          </button>
          {open && (
            <div className="dropdown">
              <button
                className="dropdown-item"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
