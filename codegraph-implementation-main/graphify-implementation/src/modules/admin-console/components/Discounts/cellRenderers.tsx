import * as React from 'react';
import * as styles from './cellRenderers.css';

// Custom cell renderer to ensure clean data display and trim on blur
export function createTrimOnEditCellRenderer() {
  return ({ value, onChange }: { value: any; onChange: (newValue: any) => void }) => {
    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      const trimmedValue = e.target.value.trim();
      if (trimmedValue !== e.target.value) {
        onChange(trimmedValue);
      }
    };

    return (
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={handleBlur}
        className={styles.fullWidthInput}
      />
    );
  };
}

// Read-only cell renderer for non-editable fields
export function createReadOnlyCell() {
  return (value: any) => <span>{value}</span>;
}

// Filter renderer for status dropdown
export function createStatusFilterRenderer() {
  return ({ value, onChange }: { value: any; onChange: (newValue: any) => void }) => (
    <select
      value={typeof value === 'boolean' ? (value ? 'true' : 'false') : value ?? ''}
      onChange={e => {
        const v = e.target.value;
        if (v === '') onChange(undefined);
        else if (v === 'true') onChange(true);
        else if (v === 'false') onChange(false);
      }}
      className={styles.fullWidthSelect}
    >
      <option value="">All Status</option>
      <option value="true">Active</option>
      <option value="false">Inactive</option>
    </select>
  );
}
