import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  History,
  Globe,
  UserCircle,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { CommandPalette } from './CommandPalette';

const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/history', label: 'Detection History', icon: History },
  { to: '/website-scores', label: 'Website Risk Scores', icon: Globe },
  { to: '/profile', label: 'Profile', icon: UserCircle }
];

const ROUTE_META = {
  '/overview': { title: 'Overview', subtitle: 'Your scanning activity and website safety summary' },
  '/history': { title: 'Detection History', subtitle: 'Review flagged alerts, confidence scores, and trick types' },
  '/website-scores': { title: 'Website Risk Scores', subtitle: 'Safety scores and scan totals for websites you visit' },
  '/profile': { title: 'Profile', subtitle: 'Manage your account details and alert preferences' }
};

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const meta = ROUTE_META[location.pathname] || {
    title: 'PatternGuard',
    subtitle: 'Safe browsing & alert summary'
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const displayName = user?.name || (user?.email ? user.email.split('@')[0] : 'Account');
  const initials = displayName.slice(0, 1).toUpperCase();

  const SidebarContent = ({ isMobile = false }) => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1rem 0.75rem' }}>
      {/* Brand Header — clicks go to Landing Page */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed && !isMobile ? 'center' : 'space-between',
          padding: '0.25rem 0.4rem 1.25rem',
          gap: '0.5rem'
        }}
      >
        <NavLink
          to="/"
          onClick={() => isMobile && setMobileOpen(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.68rem',
            textDecoration: 'none',
            minWidth: 0
          }}
          title="Go to PatternGuard Home"
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'var(--accent-ink)',
              border: '1px solid var(--border-strong)',
              display: 'grid',
              placeItems: 'center',
              color: '#f59e0b',
              flexShrink: 0,
              boxShadow: 'var(--shadow-xs)'
            }}
          >
            <ShieldAlert size={19} strokeWidth={2.2} />
          </div>
          {(!collapsed || isMobile) && (
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: '0.98rem',
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.1
                }}
              >
                PatternGuard
              </div>
              <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Safe Browsing
              </div>
            </div>
          )}
        </NavLink>

        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="pg-btn pg-btn-ghost"
            style={{ padding: '0.35rem', borderRadius: '8px' }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="pg-btn pg-btn-ghost"
            style={{ padding: '0.35rem' }}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', flex: 1 }}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
                gap: '0.72rem',
                padding: collapsed && !isMobile ? '0.68rem' : '0.65rem 0.85rem',
                borderRadius: '9px',
                fontSize: '0.88rem',
                fontWeight: isActive ? 600 : 500,
                textDecoration: 'none',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-primary-soft)' : 'transparent',
                border: isActive ? '1px solid var(--status-warning-border)' : '1px solid transparent',
                transition: 'all 0.15s ease'
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.2 : 1.9}
                    style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)', flexShrink: 0 }}
                  />
                  {(!collapsed || isMobile) && <span>{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Account + Sign Out */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: '0.85rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}
      >
        {(!collapsed || isMobile) && (
          <NavLink
            to="/profile"
            onClick={() => isMobile && setMobileOpen(false)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.45rem 0.55rem',
              borderRadius: '9px',
              textDecoration: 'none',
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'var(--accent-ink)',
                color: '#f59e0b',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
                fontSize: '0.84rem',
                flexShrink: 0
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {displayName}
              </div>
              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--text-muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {user?.email || ''}
              </div>
            </div>
          </NavLink>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="pg-btn pg-btn-ghost"
          style={{
            width: '100%',
            justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
            padding: collapsed && !isMobile ? '0.62rem' : '0.55rem 0.8rem',
            color: 'var(--status-danger)',
            fontSize: '0.85rem'
          }}
          title="Sign Out"
        >
          <LogOut size={17} />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'transparent', position: 'relative', zIndex: 1 }}>
      {/* Desktop Sidebar */}
      <aside
        className="desktop-only"
        style={{
          width: collapsed ? '74px' : '248px',
          flexShrink: 0,
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderRight: '1px solid var(--border-subtle)',
          position: 'sticky',
          top: 0,
          height: '100vh',
          transition: 'width 0.2s var(--ease-snappy)',
          zIndex: 20
        }}
      >
        <div style={{ width: '100%', height: '100%' }}>
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            display: 'flex'
          }}
        >
          <div
            onClick={() => setMobileOpen(false)}
            style={{ position: 'absolute', inset: 0, background: 'rgba(11, 12, 15, 0.52)', backdropFilter: 'blur(3px)' }}
          />
          <aside
            style={{
              position: 'relative',
              width: '264px',
              maxWidth: '82vw',
              height: '100%',
              background: 'var(--bg-surface)',
              borderRight: '1px solid var(--border-subtle)',
              zIndex: 61
            }}
          >
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Top Utility Bar */}
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 15,
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '0.82rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="mobile-only pg-btn pg-btn-secondary"
              style={{ padding: '0.45rem' }}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.18rem',
                  fontWeight: 700,
                  margin: 0,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.015em',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {meta.title}
              </h1>
              <p
                style={{
                  fontSize: '0.79rem',
                  margin: '1px 0 0',
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="pg-btn pg-btn-secondary"
              style={{
                padding: '0.42rem 0.72rem',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                gap: '0.6rem'
              }}
              title="Open Command Palette (Ctrl+K)"
            >
              <Search size={14} style={{ color: 'var(--accent-primary)' }} />
              <span className="desktop-only" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Search or check text...
              </span>
              <span className="pg-kbd">Ctrl K</span>
            </button>

            <ThemeToggle />
          </div>
        </header>

        {/* Page View */}
        <main style={{ flex: 1, padding: '1.5rem', maxWidth: '1400px', width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
