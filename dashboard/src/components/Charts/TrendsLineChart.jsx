import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { getTrends } from '../../api/dashboard.api';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="pg-card"
        style={{
          padding: '0.7rem 0.95rem',
          boxShadow: 'var(--shadow-md)',
          borderRadius: '10px',
        }}
      >
        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{label}</div>
        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-primary)' }} />
          {payload[0].value} Flagged Patterns
        </div>
      </div>
    );
  }
  return null;
};

export const TrendsLineChart = () => {
  const [range, setRange] = useState('7d');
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
          count: item.darkPatternsDetected ?? 0,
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

  return (
    <div className="pg-card" style={{ padding: '1.35rem', width: '100%' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={18} color="var(--accent-primary)" />
            Detection Activity
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            Daily dark patterns flagged across scanned pages
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            background: 'var(--bg-surface-muted)',
            padding: '0.25rem',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {['7d', '30d', '90d'].map((r) => {
            const active = range === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                style={{
                  position: 'relative',
                  padding: '0.32rem 0.78rem',
                  fontSize: '0.78rem',
                  fontWeight: active ? 600 : 500,
                  borderRadius: '7px',
                  border: 'none',
                  cursor: 'pointer',
                  background: 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                {active && (
                  <motion.div
                    layoutId="trend-range-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '7px',
                      background: 'var(--bg-surface)',
                      boxShadow: 'var(--shadow-xs)',
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{r.toUpperCase()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="pg-skeleton" style={{ height: '270px', width: '100%' }} />
      ) : error ? (
        <div
          style={{
            height: '270px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--status-danger)',
            fontSize: '0.88rem',
            textAlign: 'center',
            padding: '1rem',
          }}
        >
          {error}
        </div>
      ) : data.length === 0 ? (
        <div
          style={{
            height: '270px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
          }}
        >
          No detection activity recorded in this window yet.
        </div>
      ) : (
        <div style={{ width: '100%', height: '270px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 10, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="pgAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis dataKey="date" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#4f46e5"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#pgAreaFill)"
                activeDot={{ r: 5, fill: '#4f46e5', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
