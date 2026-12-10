import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  LayoutDashboard,
  History,
  Globe,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/history', label: 'Detection History', icon: History },
  { to: '/website-scores', label: 'Domain Risk Scores', icon: Globe },
  { to: '/profile', label: 'Profile', icon: User },
];

const ROUTE_TITLES = {
  '/overview': { title: 'Overview', subtitle: 'Real-time scan telemetry & pattern insights' },
  '/history': { title: 'Detection History', subtitle: 'Browse, filter, and inspect flagged UI snippets' },
  '/website-scores': { title: 'Domain Risk Scores', subtitle: 'Ranked deception density across scanned websites' },
  '/profile': { title: 'Profile', subtitle: 'Manage your account and workspace preferences' },
};

export const AppShell = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pageMeta = ROUTE_TITLES[location.pathname] || {
    title: 'Dashboard',
    subtitle: 'PatternGuard Intelligence',
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const userInitial = (user?.name || user?.email || 'A').charAt(0).toUpperCase();

  const renderNavLinks = (isCollapsed = false, onNavigate = () => {}) => (
    <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.to;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            title={isCollapsed ? item.label : undefined}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isCollapsed ? 'center' : 'flex-start',
              gap: '0.75rem',
              padding: isCollapsed ? '0.75rem' : '0.72rem 0.9rem',
              borderRadius: '11px',
              fontSize: '0.9rem',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
              transition: 'color 0.18s ease',
            }}
          >
            {isActive && (
              <motion.div
                layoutId="sidebar-active-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '11px',
                  background: 'var(--accent-primary-soft)',
                  zIndex: 0,
                }}
              />
            )}
            <Icon size={18} style={{ position: 'relative', zIndex: 1, flexShrink: 0 }} />
            {!isCollapsed && (
              <span style={{ position: 'relative', zIndex: 1, whiteSpace: 'nowrap' }}>{item.label}</span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 78 : 256 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="desktop-only"
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          flexShrink: 0,
          flexDirection: 'column',
          padding: '1.15rem 0.85rem',
          background: 'var(--bg-surface)',
          borderRight: '1px solid var(--border-subtle)',
          zIndex: 30,
        }}
      >
        {/* Brand Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            marginBottom: '1.5rem',
            padding: '0 0.25rem',
          }}
        >
          <NavLink to="/" title="Go to Landing Page" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'var(--accent-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                flexShrink: 0,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <Shield size={19} />
            </div>
            {!collapsed && (
              <div style={{ lineHeight: 1.15 }}>
                <div style={{ fontWeight: 800, fontSize: '1rem', fontFamily: 'var(--font-heading)' }}>
                  PatternGuard
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  UX Trust Console
                </div>
              </div>
            )}
          </NavLink>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="pg-btn pg-btn-ghost"
              style={{ padding: '0.4rem', borderRadius: '8px' }}
            >
              <PanelLeftClose size={17} />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="pg-btn pg-btn-ghost"
            style={{ padding: '0.5rem', marginBottom: '1rem', width: '100%' }}
          >
            <PanelLeftOpen size={18} />
          </button>
        )}

        {renderNavLinks(collapsed)}

        {/* User Profile Footer */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <div
            onClick={() => navigate('/profile')}
            title="View Profile"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: '0.65rem',
              padding: '0.45rem 0.5rem',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-surface-muted)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
                fontWeight: 700,
                fontSize: '0.88rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {userInitial}
            </div>
            {!collapsed && (
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user?.name || (user?.email ? user.email.split('@')[0] : '')}
                </div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user?.email || ''}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="pg-btn pg-btn-ghost"
            style={{
              justifyContent: collapsed ? 'center' : 'flex-start',
              padding: collapsed ? '0.65rem' : '0.6rem 0.75rem',
              color: 'var(--status-danger)',
              width: '100%',
            }}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Clean Top Utility Bar */}
        <header
          className="pg-glass"
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 20,
            padding: '0.85rem 1.75rem',
            borderTop: 'none',
            borderLeft: 'none',
            borderRight: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="pg-btn pg-btn-secondary mobile-only"
              style={{ padding: '0.45rem' }}
            >
              <Menu size={18} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h2
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {pageMeta.title}
              </h2>
              <p
                className="desktop-only"
                style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}
              >
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <ThemeToggle />
          </div>
        </header>

        {/* Page Body */}
        <main style={{ flex: 1, padding: '1.75rem', maxWidth: '1380px', width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.45)',
                backdropFilter: 'blur(4px)',
                zIndex: 60,
              }}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                bottom: 0,
                width: '272px',
                background: 'var(--bg-surface)',
                borderRight: '1px solid var(--border-subtle)',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 70,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <NavLink to="/" onClick={() => setMobileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '9px',
                      background: 'var(--accent-gradient)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                    }}
                  >
                    <Shield size={18} />
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1rem', fontFamily: 'var(--font-heading)' }}>
                    PatternGuard
                  </span>
                </NavLink>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="pg-btn pg-btn-ghost"
                  style={{ padding: '0.4rem' }}
                >
                  <X size={18} />
                </button>
              </div>

              {renderNavLinks(false, () => setMobileOpen(false))}

              <button
                type="button"
                onClick={handleLogout}
                className="pg-btn pg-btn-ghost"
                style={{ justifyContent: 'flex-start', color: 'var(--status-danger)', marginTop: 'auto' }}
              >
                <LogOut size={16} /> Sign Out
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
