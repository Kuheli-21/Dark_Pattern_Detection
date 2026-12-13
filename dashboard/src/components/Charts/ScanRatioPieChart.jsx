import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div className="pg-card" style={{ padding: '0.62rem 0.85rem', boxShadow: 'var(--shadow-md)', borderRadius: '10px' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>{item.name}</div>
        <div className="mono" style={{ fontSize: '0.88rem', fontWeight: 700, color: item.payload.color }}>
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
    { name: 'Misleading Tricks', value: totalDetections, percentage: detectionsPct, color: '#dc2626' },
    { name: 'Normal Wording', value: cleanScans, percentage: cleanPct, color: '#059669' }
  ];

  return (
    <div
      className="pg-card"
      style={{
        padding: '1.35rem',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}
    >
      <div>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.04rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PieIcon size={17} style={{ color: 'var(--status-danger)' }} />
          Safety Breakdown
        </h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.18rem 0 0' }}>
          Misleading tricks spotted vs normal wording
        </p>
      </div>

      <div style={{ width: '100%', height: '205px', position: 'relative', margin: '0.5rem 0' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={84}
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
            pointerEvents: 'none'
          }}
        >
          <div className="mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {totalScans.toLocaleString()}
          </div>
          <div className="mono" style={{ fontSize: '0.64rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 700 }}>
            Checked
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
        {chartData.map((entry) => (
          <div
            key={entry.name}
            style={{
              padding: '0.55rem 0.72rem',
              borderRadius: '9px',
              background: 'var(--bg-surface-muted)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.12rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.38rem', fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: entry.color }} />
              {entry.name}
            </div>
            <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {entry.value.toLocaleString()}{' '}
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>({entry.percentage}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
