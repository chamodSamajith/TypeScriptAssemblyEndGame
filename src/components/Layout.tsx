import { useEffect, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useWatchlist } from '@/hooks/useWatchlist'
import { useLocalStorage } from '@/hooks/useLocalStorage'

type Theme = 'light' | 'dark'

// Typed props with a ReactNode `children` — the standard way to type
// "whatever JSX gets passed between the opening/closing tags".
interface LayoutProps {
  children: ReactNode
}

const navLinkClass = ({ isActive }: { isActive: boolean }): string => {
  return `nav-link${isActive ? ' active' : ''}`
}

export const Layout = ({ children }: LayoutProps) => {
  const { data: watchlist } = useWatchlist()
  const count = watchlist?.length ?? 0

  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'light')

  // Bootstrap 5.3+ reads `data-bs-theme` on any ancestor to switch its color
  // scheme; setting it on <html> makes the whole page respect it.
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme)
  }, [theme])

  return (
    <>
      <nav className="navbar navbar-expand bg-body-tertiary border-bottom">
        <div className="container">
          <span className="navbar-brand">Movie Watchlist</span>
          <div className="navbar-nav">
            <NavLink to="/" className={navLinkClass} end>
              Search
            </NavLink>
            <NavLink to="/watchlist" className={navLinkClass}>
              Watchlist
              <span className="badge text-bg-secondary ms-2">{count}</span>
            </NavLink>
          </div>
          <button
            type="button"
            className="btn btn-outline-secondary ms-auto"
            aria-label="Toggle dark mode"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </nav>
      <main className="container py-4">{children}</main>
    </>
  )
}
