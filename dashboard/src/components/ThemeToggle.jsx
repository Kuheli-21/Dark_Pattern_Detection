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
        padding: compact ? '0.5rem' : '0.5rem 0.85rem',
        borderRadius: '10px',
        fontSize: '0.82rem',
        gap: '0.45rem',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: -8, opacity: 0, rotate: -30 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 8, opacity: 0, rotate: 30 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          style={{ display: 'inline-flex', alignItems: 'center' }}
        >
          {isDark ? <Sun size={16} color="#fbbf24" /> : <Moon size={16} color="#4f46e5" />}
        </motion.span>
      </AnimatePresence>
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
};
