import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  ShieldCheck,
  Sun,
  Moon,
  LogOut,
  Check,
  LayoutDashboard,
  History,
  Globe,
  Save,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const resolvedName = user?.name || (user?.email ? user.email.split('@')[0] : '');
  const [displayName, setDisplayName] = useState(resolvedName);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDisplayName(resolvedName);
  }, [resolvedName]);

  const userInitial = (displayName || user?.email || 'U').charAt(0).toUpperCase();

  const handleSaveName = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = displayName.trim();
    if (!trimmed) {
      setError('Display name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile(trimmed);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '880px' }}
    >
      {/* Profile Header Card */}
      <div
        className="pg-card"
        style={{
          padding: '1.65rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'var(--accent-gradient)',
              color: '#ffffff',
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              fontSize: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {userInitial}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{resolvedName}</h1>
              <span className="pg-badge pg-badge-success">
                <ShieldCheck size={12} /> Active Session
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              <Mail size={14} color="var(--text-muted)" />
              <span>{user?.email || ''}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="pg-btn pg-btn-secondary"
          style={{ color: 'var(--status-danger)', borderColor: 'var(--status-danger-border)' }}
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      {/* Account Details & Appearance Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '1.25rem',
        }}
      >
        {/* Account Settings */}
        <form onSubmit={handleSaveName} className="pg-card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <User size={17} color="var(--accent-primary)" />
              Account Details
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Changes are saved directly to your account in the database
            </p>
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.65rem 0.85rem',
                borderRadius: '10px',
                background: 'var(--status-danger-bg)',
                border: '1px solid var(--status-danger-border)',
                color: 'var(--status-danger)',
                fontSize: '0.82rem',
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="pg-input"
              placeholder="Your name"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="pg-input"
              style={{ opacity: 0.7, cursor: 'not-allowed' }}
            />
          </div>

          {user?.id && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              User ID: <span style={{ fontFamily: 'var(--font-mono)' }}>{user.id}</span>
            </div>
          )}

          <button type="submit" disabled={saving} className="pg-btn pg-btn-primary" style={{ marginTop: 'auto' }}>
            {saving ? (
              'Saving...'
            ) : saved ? (
              <>
                <Check size={16} /> Saved
              </>
            ) : (
              <>
                <Save size={16} /> Save Profile
              </>
            )}
          </button>
        </form>

        {/* Appearance & Workspace Preferences */}
        <div className="pg-card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Appearance</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Choose how PatternGuard looks across all dashboard views
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setTheme('light')}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                cursor: 'pointer',
                border: theme === 'light' ? '2px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                background: theme === 'light' ? 'var(--accent-primary-soft)' : 'var(--bg-surface-muted)',
                color: 'var(--text-primary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 600,
                fontSize: '0.88rem',
              }}
            >
              <Sun size={20} color="#d97706" />
              Light Mode
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                cursor: 'pointer',
                border: theme === 'dark' ? '2px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                background: theme === 'dark' ? 'var(--accent-primary-soft)' : 'var(--bg-surface-muted)',
                color: 'var(--text-primary)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 600,
                fontSize: '0.88rem',
              }}
            >
              <Moon size={20} color="#818cf8" />
              Dark Mode
            </button>
          </div>

          <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
              Quick Navigation
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button type="button" onClick={() => navigate('/overview')} className="pg-btn pg-btn-secondary" style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem' }}>
                <LayoutDashboard size={14} /> Overview
              </button>
              <button type="button" onClick={() => navigate('/history')} className="pg-btn pg-btn-secondary" style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem' }}>
                <History size={14} /> History
              </button>
              <button type="button" onClick={() => navigate('/website-scores')} className="pg-btn pg-btn-secondary" style={{ padding: '0.45rem 0.8rem', fontSize: '0.8rem' }}>
                <Globe size={14} /> Risk Scores
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
