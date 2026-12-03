import React from 'react';
import * as styles from './cellRenderers.css';

// Custom cell renderer for trimming input values
export function createTrimOnEditCellRenderer() {
  return function trimOnEditCellRenderer({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [displayValue, setDisplayValue] = React.useState(typeof value === 'string' ? value.trim() : '');

    React.useEffect(() => {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      setDisplayValue(trimmed);
      if (trimmed !== value) {
        onChange(trimmed);
      }
    }, [value, onChange]);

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

// TripType table columns configuration with JSX renderers
export function createTripTypeColumns() {
  const trimOnEditCellRenderer = createTrimOnEditCellRenderer();

  return [
    {
      key: 'code',
      label: 'Code',
      searchable: true,
      filterable: false,
      width: '40%',
      editable: true,
      required: true,
      cellRenderer: trimOnEditCellRenderer,
    },
    {
      key: 'name',
      label: 'Name',
      searchable: true,
      filterable: false,
      width: '40%',
      editable: true,
      required: true,
      cellRenderer: trimOnEditCellRenderer,
    },
    {
      key: 'isactive',
      label: 'Status',
      type: 'toggle',
      searchable: false,
      filterable: true,
      width: '20%',
      editable: true,
      required: false,
      filterRenderer: ({ value, onChange }: { value: any; onChange: (v: any) => void }) => (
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
      ),
    }
  ];
}
