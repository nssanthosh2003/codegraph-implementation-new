import * as React from 'react';
import * as styles from './cellRenderers.css';

// Custom cell renderer to ensure clean data display and trim on blur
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
