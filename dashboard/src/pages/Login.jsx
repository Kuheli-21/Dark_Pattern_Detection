import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Mail, Lock, User, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';

export function Login() {
  const { user, login, signup, error: authError } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/overview', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (mode === 'signup' && !name.trim()) {
      setLocalError('Please enter your display name.');
      return;
    }
    if (!email.trim() || !password) {
      setLocalError('Please enter both your email and password.');
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await signup(email.trim(), password, name.trim());
      }
      navigate('/overview', { replace: true });
    } catch {
      // Handled via authError state
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        background: 'transparent',
        position: 'relative',
        zIndex: 1
      }}
    >
      {/* Left Theme-Adaptive Studio Panel */}
      <div
        className="desktop-only"
        style={{
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '2.5rem',
          background: 'transparent',
          borderRight: '1px solid var(--border-subtle)',
          color: 'var(--text-primary)'
        }}
      >
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.7rem', textDecoration: 'none' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'var(--accent-ink)',
              border: '1px solid var(--border-strong)',
              display: 'grid',
              placeItems: 'center',
              color: '#f59e0b',
              boxShadow: 'var(--shadow-xs)'
            }}
          >
            <ShieldAlert size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              PatternGuard
            </div>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              SAFE BROWSING
            </div>
          </div>
        </Link>

        <div style={{ maxWidth: '460px' }}>
          <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent-primary)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
            YOUR ACCOUNT
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2.1rem',
              lineHeight: 1.12,
              margin: '0 0 1rem',
              color: 'var(--text-primary)'
            }}
          >
            Keep track of tricky websites every time you browse.
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.6, margin: '0 0 1.6rem' }}>
            Sign in with your account to check website safety scores, browse saved alerts, and sync results from your Chrome extension.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {[
              'Smart detection that skips normal prices & labels',
              'Searchable history and website safety breakdowns',
              'Download your saved reports anytime'
            ].map((bullet) => (
              <div key={bullet} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0 }} />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          Synced automatically with your browser extension
        </div>
      </div>

      {/* Right Authentication Form */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.5rem',
          position: 'relative'
        }}
      >
        <div style={{ position: 'absolute', top: '1.25rem', right: '1.5rem' }}>
          <ThemeToggle />
        </div>

        <div className="pg-card" style={{ width: '100%', maxWidth: '420px', padding: '1.85rem', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ marginBottom: '1.35rem' }}>
            <div style={{ display: 'flex', gap: '0.35rem', padding: '0.28rem', borderRadius: '9px', background: 'var(--bg-surface-muted)', marginBottom: '1.2rem' }}>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLocalError('');
                }}
                style={{
                  flex: 1,
                  padding: '0.48rem',
                  border: 'none',
                  borderRadius: '7px',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  background: mode === 'login' ? 'var(--bg-surface)' : 'transparent',
                  color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: mode === 'login' ? 'var(--shadow-xs)' : 'none'
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setLocalError('');
                }}
                style={{
                  flex: 1,
                  padding: '0.48rem',
                  border: 'none',
                  borderRadius: '7px',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  background: mode === 'signup' ? 'var(--bg-surface)' : 'transparent',
                  color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: mode === 'signup' ? 'var(--shadow-xs)' : 'none'
                }}
              >
                Create Account
              </button>
            </div>

            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', margin: '0 0 0.25rem', fontWeight: 700 }}>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {mode === 'login'
                ? 'Sign in to open your PatternGuard dashboard'
                : 'Save your browsing alerts and website scores'}
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            {mode === 'signup' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                  Display Name
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priyanshu Das"
                    className="pg-input"
                    style={{ paddingLeft: '2.4rem' }}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="pg-input"
                  style={{ paddingLeft: '2.4rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'Minimum 8 characters' : 'Enter your password'}
                  className="pg-input"
                  style={{ paddingLeft: '2.4rem' }}
                />
              </div>
            </div>

            {displayError && (
              <div
                style={{
                  padding: '0.68rem 0.85rem',
                  borderRadius: '8px',
                  background: 'var(--status-danger-bg)',
                  border: '1px solid var(--status-danger-border)',
                  color: 'var(--status-danger)',
                  fontSize: '0.82rem',
                  fontWeight: 500
                }}
              >
                {displayError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="pg-btn pg-btn-ink"
              style={{ width: '100%', padding: '0.72rem', fontSize: '0.9rem', marginTop: '0.2rem' }}
            >
              {submitting ? <Loader2 size={16} className="pg-spin" /> : null}
              {submitting
                ? 'Signing in...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>

          <div style={{ marginTop: '1.15rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <Link to="/" style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}>
              &larr; Back to PatternGuard Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
