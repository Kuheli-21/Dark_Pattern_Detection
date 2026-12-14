import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Save,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  Loader2,
  ArrowRight,
  Activity,
  Globe,
  ShieldAlert,
  Server,
  RefreshCw,
  Download,
  KeyRound,
  Copy,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getOverviewStats } from '../api/dashboard.api';

export function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(
    user?.name || (user?.email ? user.email.split('@')[0] : '')
  );
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [saveError, setSaveError] = useState('');

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [latencyMs, setLatencyMs] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  const [defaultHistoryConfidence, setDefaultHistoryConfidence] = useState(() => {
    const saved = localStorage.getItem('pg-default-confidence');
    return saved ? Number(saved) : 80;
  });

  useEffect(() => {
    setDisplayName(user?.name || (user?.email ? user.email.split('@')[0] : ''));
  }, [user?.name, user?.email]);

  const loadWorkspaceTelemetry = async () => {
    setStatsLoading(true);
    setStatsError('');
    const t0 = performance.now();
    try {
      const res = await getOverviewStats();
      setLatencyMs(Math.round(performance.now() - t0));
      setStats(res);
    } catch (err) {
      setLatencyMs(null);
      setStatsError(err.friendlyMessage || 'Could not reach PatternGuard sync service.');
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspaceTelemetry();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaving(true);
    try {
      await updateProfile(displayName.trim());
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    } catch (err) {
      setSaveError(err.friendlyMessage || err.response?.data?.error || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUserId = async () => {
    if (!user?.id) return;
    try {
      await navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleConfidencePrefChange = (val) => {
    setDefaultHistoryConfidence(val);
    localStorage.setItem('pg-default-confidence', String(val));
  };

  const handleDownloadSnapshot = () => {
    const summary = stats?.summary || {};
    const topCategories = (stats?.topPatternTypes || [])
      .map((t) => `${t.patternType}:${t.count}`)
      .join(' | ');

    const rows = [
      ['Account Email', user?.email || ''],
      ['Display Name', labelName],
      ['Account ID', user?.id || ''],
      ['Exported On', new Date().toISOString()],
      ['Websites Checked', summary.totalWebsitesScanned ?? 0],
      ['High Risk Websites', summary.highRiskWebsitesCount ?? 0],
      ['Items Checked', summary.totalScansPerformed ?? 0],
      ['Tricks Caught', summary.totalDarkPatternsDetected ?? 0],
      ['Average Risk Score', Math.round(summary.averageRiskScore ?? 0)],
      ['Most Common Trick Types', topCategories || 'None']
    ];
    const csv = rows
      .map(([k, v]) => `"${String(k).replace(/"/g, '""')}","${String(v).replace(/"/g, '""')}"`)
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `patternguard-workspace-summary-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const labelName = displayName || user?.name || (user?.email ? user.email.split('@')[0] : 'Account');
  const initial = labelName.slice(0, 1).toUpperCase();
  const summary = stats?.summary || {};
  const topPattern = stats?.topPatternTypes?.[0];

  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Identity Banner */}
      <div
        className="pg-card"
        style={{
          padding: '1.45rem 1.65rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '14px',
              background: 'var(--accent-ink)',
              border: '1px solid var(--border-strong)',
              display: 'grid',
              placeItems: 'center',
              color: '#f59e0b',
              fontFamily: 'var(--font-heading)',
              fontSize: '1.5rem',
              fontWeight: 700,
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            {initial}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontFamily: 'var(--font-heading)', margin: 0, fontSize: '1.28rem', fontWeight: 700 }}>
                {labelName}
              </h2>
              <span className="pg-badge pg-badge-success">
                <ShieldCheck size={12} /> Signed In
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.24rem', display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Mail size={14} style={{ color: 'var(--text-muted)' }} /> {user?.email || 'No email'}
              </span>
              {user?.id && (
                <button
                  type="button"
                  onClick={handleCopyUserId}
                  className="mono"
                  style={{
                    border: 'none',
                    background: 'var(--bg-surface-muted)',
                    color: 'var(--text-muted)',
                    borderRadius: '6px',
                    padding: '0.16rem 0.48rem',
                    fontSize: '0.73rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  title="Copy User ID"
                >
                  ID: {user.id}
                  {copiedId ? <Check size={11} style={{ color: 'var(--status-success)' }} /> : <Copy size={11} />}
                </button>
              )}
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

      {/* Main Two-Column Workspace Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.2rem' }}>
        {/* Left Column: Persistent Account Form */}
        <form onSubmit={handleSave} className="pg-card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-heading)', margin: 0, fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <User size={17} style={{ color: 'var(--accent-primary)' }} /> Account Identity
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Updates your display name across all dashboard views
            </p>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="pg-input"
              placeholder="Your display name"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
              Registered Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="pg-input"
              style={{ opacity: 0.72, cursor: 'not-allowed', background: 'var(--bg-surface-muted)' }}
            />
          </div>

          <div
            style={{
              padding: '0.8rem 0.9rem',
              borderRadius: '9px',
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <KeyRound size={15} style={{ color: 'var(--accent-primary)' }} />
              <span>Account Security: Active &amp; Protected</span>
            </div>
            <span className="pg-badge pg-badge-success" style={{ fontSize: '0.66rem' }}>ACTIVE</span>
          </div>

          {saveError && (
            <div style={{ fontSize: '0.82rem', color: 'var(--status-danger)' }}>{saveError}</div>
          )}

          <button type="submit" disabled={saving} className="pg-btn pg-btn-ink" style={{ marginTop: 'auto' }}>
            {saving ? <Loader2 size={15} className="pg-spin" /> : <Save size={15} />}
            {saving ? 'Saving...' : 'Save Account Details'}
          </button>

          {savedBanner && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--status-success)' }}>
              <CheckCircle2 size={15} /> Profile updated across all views.
            </div>
          )}
        </form>

        {/* Right Column: Live Audit Telemetry Snapshot */}
        <div className="pg-card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.6rem' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-heading)', margin: 0, fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Activity size={17} style={{ color: 'var(--accent-primary)' }} /> Your Activity Summary
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Live totals saved from your browser scans
              </p>
            </div>
            <button
              type="button"
              onClick={loadWorkspaceTelemetry}
              disabled={statsLoading}
              className="pg-btn pg-btn-secondary"
              style={{ padding: '0.32rem 0.62rem', fontSize: '0.75rem' }}
              title="Refresh activity summary"
            >
              <RefreshCw size={13} className={statsLoading ? 'pg-spin' : ''} />
            </button>
          </div>

          {statsError ? (
            <div
              style={{
                padding: '0.85rem',
                borderRadius: '9px',
                background: 'var(--status-danger-bg)',
                border: '1px solid var(--status-danger-border)',
                color: 'var(--status-danger)',
                fontSize: '0.82rem'
              }}
            >
              {statsError}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
              <div style={{ padding: '0.82rem', borderRadius: '9px', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Globe size={13} style={{ color: 'var(--accent-secondary)' }} /> Websites Checked
                </div>
                <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.25rem' }}>
                  {statsLoading ? '...' : (summary.totalWebsitesScanned ?? 0).toLocaleString()}
                </div>
              </div>

              <div style={{ padding: '0.82rem', borderRadius: '9px', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ShieldAlert size={13} style={{ color: 'var(--status-danger)' }} /> Tricks Caught
                </div>
                <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '0.25rem' }}>
                  {statsLoading ? '...' : (summary.totalDarkPatternsDetected ?? 0).toLocaleString()}
                </div>
              </div>

              <div style={{ padding: '0.82rem', borderRadius: '9px', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Items Evaluated</div>
                <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '0.25rem' }}>
                  {statsLoading ? '...' : (summary.totalScansPerformed ?? 0).toLocaleString()}
                </div>
              </div>

              <div style={{ padding: '0.82rem', borderRadius: '9px', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Avg Risk / High Risk</div>
                <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '0.25rem' }}>
                  {statsLoading
                    ? '...'
                    : `${Math.round(summary.averageRiskScore ?? 0)}/100 • ${summary.highRiskWebsitesCount ?? 0} high`}
                </div>
              </div>
            </div>
          )}

          {topPattern && (
            <div
              style={{
                padding: '0.7rem 0.9rem',
                borderRadius: '9px',
                background: 'var(--bg-surface-muted)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.82rem'
              }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>Most Common Trick Found</span>
              <span className="pg-badge pg-badge-accent">
                {topPattern.patternType} ({topPattern.count})
              </span>
            </div>
          )}

          <div style={{ marginTop: 'auto', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleDownloadSnapshot}
              disabled={!stats}
              className="pg-btn pg-btn-secondary"
              style={{ flex: 1, fontSize: '0.81rem' }}
            >
              <Download size={14} /> Download Summary
            </button>
            <Link
              to="/history"
              className="pg-btn pg-btn-ink"
              style={{ textDecoration: 'none', fontSize: '0.81rem' }}
            >
              Inspect Logs <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Pipeline Connectivity & Inspection Thresholds */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.2rem' }}>
        {/* Live Stack Status */}
        <div className="pg-card" style={{ padding: '1.3rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)', margin: 0, fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Server size={16} style={{ color: 'var(--accent-secondary)' }} /> Protection &amp; Sync Status
            </h3>
            {latencyMs !== null && (
              <span className="mono pg-badge pg-badge-success">Live &amp; Ready</span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.83rem' }}>
            {[
              {
                name: 'Saved History & Scores',
                endpoint: 'Stores your e-commerce website reports',
                status: statsError ? 'Offline' : 'Connected',
                ok: !statsError
              },
              {
                name: 'Smart Trick Detection',
                endpoint: 'Skips normal prices & checks wording live',
                status: statsError ? 'Offline' : stats?.serviceHealth?.aiUp ? 'Online' : 'Unavailable',
                ok: !statsError && Boolean(stats?.serviceHealth?.aiUp)
              },
              {
                name: 'Browser Extension Sync',
                endpoint: 'Scans e-commerce websites automatically',
                status: statsError ? 'Offline' : 'Connected',
                ok: !statsError
              }
            ].map((svc) => (
              <div
                key={svc.name}
                style={{
                  padding: '0.58rem 0.8rem',
                  borderRadius: '8px',
                  background: 'var(--bg-surface-subtle)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  flexWrap: 'wrap'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{svc.name}</div>
                  <div className="mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>{svc.endpoint}</div>
                </div>
                <span className={`pg-badge ${svc.ok ? 'pg-badge-success' : 'pg-badge-danger'}`} style={{ fontSize: '0.67rem' }}>
                  {svc.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Analyst Preferences + Quick Navigation */}
        <div className="pg-card" style={{ padding: '1.3rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-heading)', margin: 0, fontSize: '1rem', fontWeight: 700 }}>
              Alert Sensitivity &amp; Shortcuts
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Choose how strict your alert filter should be in History
            </p>
          </div>

          <div
            style={{
              padding: '0.85rem 0.95rem',
              borderRadius: '9px',
              background: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Minimum Confidence Filter
              </span>
              <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                {defaultHistoryConfidence}%+
              </span>
            </div>
            <input
              type="range"
              min={70}
              max={95}
              step={5}
              value={defaultHistoryConfidence}
              onChange={(e) => handleConfidencePrefChange(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              <span>70% (Show more)</span>
              <span>80% (Balanced)</span>
              <span>95% (Strict)</span>
            </div>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <div style={{ fontSize: '0.77rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
              Quick Links
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Link to="/overview" className="pg-btn pg-btn-secondary" style={{ textDecoration: 'none', padding: '0.42rem 0.78rem', fontSize: '0.79rem' }}>
                Overview <ArrowRight size={13} />
              </Link>
              <Link to="/history" className="pg-btn pg-btn-secondary" style={{ textDecoration: 'none', padding: '0.42rem 0.78rem', fontSize: '0.79rem' }}>
                Detection History <ArrowRight size={13} />
              </Link>
              <Link to="/website-scores" className="pg-btn pg-btn-secondary" style={{ textDecoration: 'none', padding: '0.42rem 0.78rem', fontSize: '0.79rem' }}>
                Website Risk Scores <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
