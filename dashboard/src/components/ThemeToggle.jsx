import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className="pg-btn pg-btn-secondary"
      style={{
        padding: compact ? '0.48rem' : '0.46rem 0.82rem',
        borderRadius: '9px',
        fontSize: '0.8rem',
        gap: '0.42rem',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: -6, opacity: 0, rotate: -25 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 6, opacity: 0, rotate: 25 }}
          transition={{ duration: 0.15 }}
          style={{ display: 'inline-flex', alignItems: 'center' }}
        >
          {isDark ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#111318" />}
        </motion.span>
      </AnimatePresence>
      {!compact && <span className="mono">{isDark ? 'LIGHT' : 'DARK'}</span>}
    </button>
  );
};
