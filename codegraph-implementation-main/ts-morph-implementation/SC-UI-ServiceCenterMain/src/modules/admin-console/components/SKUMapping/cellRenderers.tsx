import React from 'react';
import * as styles from './cellRenderers.css';

// Custom cell renderer for trimming input - extracted from original component
export function createTrimOnEditCellRenderer() {
  return function trimOnEditCellRenderer({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [displayValue, setDisplayValue] = React.useState(typeof value === 'string' ? value.trim() : '');

    React.useEffect(() => {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      setDisplayValue(trimmed);
      if (trimmed !== value) {
        onChange(trimmed);
      }
    }, [value]);

    return (
      <input
        type="text"
        value={displayValue}
        onChange={e => {
          setDisplayValue(e.target.value);
          onChange(e.target.value);
        }}
        onBlur={e => {
          const trimmed = e.target.value.trim();
          setDisplayValue(trimmed);
          onChange(trimmed);
        }}
        className={styles.fullWidthInput}
      />
    );
  };
}

// Pre-instantiated renderer for direct use
export const trimOnEditCellRenderer = createTrimOnEditCellRenderer();

// Custom cell renderer for passenger type codes display (codes only)
export function createPassengerTypeCodesDisplayRenderer() {
  return function passengerTypeCodesDisplayRenderer({ value }: { value: string[] | string }) {
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return <span>-</span>;
    }
    if (typeof value === 'string') {
      return <span>{value}</span>;
    }
    return <span>{value.join(', ')}</span>;
  };
}

// Pre-instantiated renderer for direct use
export const passengerTypeCodesDisplayRenderer = createPassengerTypeCodesDisplayRenderer();
