import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';

export const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errMessage, setErrMessage] = useState('');

  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/overview';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMessage('');

    if (!email.trim() || !password.trim()) {
      setErrMessage('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signup(email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setErrMessage(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.25rem 1.5rem',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          maxWidth: '1120px',
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link to="/" className="pg-btn pg-btn-ghost" style={{ padding: '0.45rem 0.75rem', fontSize: '0.86rem' }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <ThemeToggle />
      </div>

      {/* Centered Split Auth Card */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 0',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="pg-card"
          style={{
            maxWidth: '940px',
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {/* Left Panel: Clean Value & Context */}
          <div
            style={{
              padding: '2.5rem',
              background: 'var(--accent-gradient)',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '2rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '2rem' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Shield size={20} color="#ffffff" />
                </div>
                <span style={{ fontWeight: 800, fontSize: '1.15rem', fontFamily: 'var(--font-heading)' }}>
                  PatternGuard
                </span>
              </div>

              <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.18, marginBottom: '0.85rem' }}>
                Clear visibility into deceptive web UX.
              </h1>
              <p style={{ fontSize: '0.94rem', opacity: 0.9, lineHeight: 1.6 }}>
                Monitor scan trends, audit domain risk scores, and inspect every flagged dark pattern snippet in one organized dashboard.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontSize: '0.88rem' }}>
              {[
                'DistilBERT NLP real-time snippet classification',
                'Interactive history filters & detailed inspection drawer',
                'Domain-level risk scoring leaderboard',
              ].map((item) => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', opacity: 0.95 }}>
                  <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Form */}
          <div style={{ padding: '2.5rem' }}>
            {/* Mode Switcher */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.35rem',
                padding: '0.3rem',
                background: 'var(--bg-surface-muted)',
                borderRadius: '11px',
                border: '1px solid var(--border-subtle)',
                marginBottom: '1.75rem',
              }}
            >
              {[
                { label: 'Sign In', val: false },
                { label: 'Create Account', val: true },
              ].map((tab) => {
                const active = isSignUp === tab.val;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => {
                      setIsSignUp(tab.val);
                      setErrMessage('');
                    }}
                    style={{
                      position: 'relative',
                      padding: '0.55rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                      fontWeight: active ? 600 : 500,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                    }}
                  >
                    {active && (
                      <motion.div
                        layoutId="auth-tab-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: '8px',
                          background: 'var(--bg-surface)',
                          boxShadow: 'var(--shadow-xs)',
                          zIndex: 0,
                        }}
                      />
                    )}
                    <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              {isSignUp ? 'Create your analyst account' : 'Welcome back'}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              {isSignUp
                ? 'Start monitoring dark pattern scans across domains.'
                : 'Sign in to access your threat console and scan history.'}
            </p>

            {errMessage && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '10px',
                  background: 'var(--status-danger-bg)',
                  border: '1px solid var(--status-danger-border)',
                  color: 'var(--status-danger)',
                  fontSize: '0.85rem',
                  marginBottom: '1.25rem',
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{errMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label
                  htmlFor="auth-email"
                  style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}
                >
                  Email address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={16}
                    style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="pg-input"
                    style={{ paddingLeft: '2.5rem' }}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-secondary)' }}
                >
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={16}
                    style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pg-input"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="pg-btn pg-btn-primary"
                style={{ width: '100%', padding: '0.78rem', marginTop: '0.25rem' }}
              >
                {loading ? 'Signing in...' : isSignUp ? 'Create Account' : 'Sign In'}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
