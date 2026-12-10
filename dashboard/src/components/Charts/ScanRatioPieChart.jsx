import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div className="pg-card" style={{ padding: '0.65rem 0.9rem', boxShadow: 'var(--shadow-md)', borderRadius: '10px' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.name}</div>
        <div style={{ fontSize: '0.92rem', fontWeight: 700, color: item.payload.color }}>
          {item.value.toLocaleString()} ({item.payload.percentage}%)
        </div>
      </div>
    );
  }
  return null;
};

export const ScanRatioPieChart = ({ totalScans = 0, totalDetections = 0 }) => {
  const cleanScans = Math.max(0, totalScans - totalDetections);
  const total = Math.max(1, totalScans);

  const detectionsPct = ((totalDetections / total) * 100).toFixed(1);
  const cleanPct = ((cleanScans / total) * 100).toFixed(1);

  const chartData = [
    { name: 'Dark Patterns', value: totalDetections, percentage: detectionsPct, color: '#e11d48' },
    { name: 'Clean Copy', value: cleanScans, percentage: cleanPct, color: '#059669' },
  ];

  return (
    <div className="pg-card" style={{ padding: '1.35rem', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PieIcon size={18} color="var(--status-danger)" />
          Classification Split
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
          Flagged dark patterns vs clean UI copy
        </p>
      </div>

      <div style={{ width: '100%', height: '210px', position: 'relative', margin: '0.5rem 0' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={86}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
            {totalScans.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
            Total Scanned
          </div>
        </div>
      </div>

      {/* Crisp Legend Pills */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
        {chartData.map((entry) => (
          <div
            key={entry.name}
            style={{
              padding: '0.55rem 0.75rem',
              borderRadius: '10px',
              background: 'var(--bg-surface-muted)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.15rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: entry.color }} />
              {entry.name}
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>
              {entry.percentage}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
