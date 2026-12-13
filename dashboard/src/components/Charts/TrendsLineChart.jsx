import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { Calendar } from 'lucide-react';
import { getTrends } from '../../api/dashboard.api';

const CustomTooltip = ({ active, payload, label, metric }) => {
  if (active && payload && payload.length) {
    const color = metric === 'scanned' ? '#0284c7' : '#d97706';
    const caption = metric === 'scanned' ? 'Items Checked' : 'Tricks Spotted';
    return (
      <div
        className="pg-card"
        style={{
          padding: '0.68rem 0.9rem',
          boxShadow: 'var(--shadow-md)',
          borderRadius: '10px'
        }}
      >
        <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
          {label}
        </div>
        <div
          className="mono"
          style={{
            fontSize: '0.92rem',
            fontWeight: 700,
            color,
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
          {Number(payload[0].value || 0).toLocaleString()} {caption}
        </div>
      </div>
    );
  }
  return null;
};

export const TrendsLineChart = () => {
  const [range, setRange] = useState('7d');
  const [metric, setMetric] = useState('flagged');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const fetchTrends = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getTrends(range);
        const raw = res.trends || [];
        const mapped = raw.map((item) => ({
          date: item.date?.slice(5) || item.date,
          flagged: item.darkPatternsDetected ?? 0,
          scanned: item.scannedSnippets ?? 0
        }));
        if (mounted) setData(mapped);
      } catch (err) {
        console.error('Error fetching trends:', err);
        if (mounted) setError(err.friendlyMessage || 'Failed to load trends from backend.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchTrends();
    return () => {
      mounted = false;
    };
  }, [range]);

  const strokeColor = metric === 'scanned' ? '#0284c7' : '#d97706';

  return (
    <div className="pg-card" style={{ padding: '1.35rem', width: '100%' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.15rem',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        <div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.04rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={17} style={{ color: 'var(--accent-primary)' }} />
            Detection Activity
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.18rem 0 0' }}>
            {metric === 'flagged'
              ? 'Daily misleading tricks spotted across visited websites'
              : 'Total page text checked per day'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {/* Metric Switcher */}
          <div
            style={{
              display: 'flex',
              background: 'var(--bg-surface-muted)',
              padding: '0.2rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)'
            }}
          >
            {[
              { id: 'flagged', label: 'Flagged' },
              { id: 'scanned', label: 'Checked' }
            ].map((m) => {
              const active = metric === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  style={{
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.28rem 0.62rem',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    boxShadow: active ? 'var(--shadow-xs)' : 'none'
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Range Switcher */}
          <div
            style={{
              display: 'flex',
              background: 'var(--bg-surface-muted)',
              padding: '0.2rem',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)'
            }}
          >
            {['7d', '30d', '90d'].map((r) => {
              const active = range === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className="mono"
                  style={{
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.28rem 0.58rem',
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? 'var(--accent-primary-contrast)' : 'var(--text-muted)',
                    transition: 'all 0.14s ease'
                  }}
                >
                  {r.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="pg-skeleton" style={{ height: '240px', width: '100%' }} />
      ) : error ? (
        <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--status-danger)', fontSize: '0.86rem' }}>
          {error}
        </div>
      ) : data.length === 0 ? (
        <div style={{ height: '240px', display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          No scan activity recorded for this range yet.
        </div>
      ) : (
        <div style={{ width: '100%', height: '245px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="pgAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<CustomTooltip metric={metric} />} />
              <Area
                type="monotone"
                dataKey={metric}
                stroke={strokeColor}
                strokeWidth={2.4}
                fillOpacity={1}
                fill="url(#pgAreaFill)"
                activeDot={{ r: 5, strokeWidth: 0, fill: strokeColor }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
