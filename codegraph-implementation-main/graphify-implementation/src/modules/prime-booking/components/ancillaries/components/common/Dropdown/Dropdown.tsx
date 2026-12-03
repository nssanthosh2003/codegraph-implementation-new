import { useEffect, useRef, useState } from 'react';
import * as styles from './Dropdown.css';
import { DropdownIcon } from '@nevioservicecenter/design-system';

export type DropdownProps = {
  label: string;
  value: any;
  options: any[];
  optionKey: string;
  valueKey?: string;
  placeholder?: string;
  onChange: (value: any) => void;
  size?: 'small' | 'medium' | 'large';
  required?: boolean;
  disabled?: boolean;
  error?: string | { condition: boolean; message: string }[];
  testId?: string;
};

export function Dropdown({
  label,
  value,
  options,
  optionKey,
  valueKey,
  placeholder,
  onChange,
  size,
  required,
  disabled,
  error,
  testId,
}: DropdownProps) {
  // Use valueKey for the actual value, fallback to optionKey if not provided
  const actualValueKey = valueKey || optionKey;
  const errorMessage = Array.isArray(error)
    ? error.find((e) => e.condition)?.message
    : error;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const ignoreNextOutsideClick = useRef(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ignoreNextOutsideClick.current) {
        ignoreNextOutsideClick.current = false;
        return;
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      if (isOpen) { setIsOpen(false); setHighlightedIndex(-1); }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) { setIsOpen(true); setHighlightedIndex(0); }
      else { setHighlightedIndex((prev) => Math.min(prev + 1, options.length - 1)); }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) { setIsOpen(true); setHighlightedIndex(options.length - 1); }
      else { setHighlightedIndex((prev) => Math.max(prev - 1, 0)); }
    } else if (e.key === 'Enter' && highlightedIndex >= 0 && isOpen) {
      e.preventDefault();
      onChange(options[highlightedIndex][actualValueKey]);
      setIsOpen(false);
      setHighlightedIndex(-1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <div className={styles.container({ size })} ref={dropdownRef}>
      <label className={styles.label}>
        {label}{required && <span className={styles.required}>*</span>}
      </label>
      <div style={{ width: '100%' }}>
        <div
          className={`${styles.input} ${errorMessage ? styles.inputError : ''} ${disabled ? styles.inputDisabled : ''}`}
          onFocus={() => { if (!disabled && !isOpen) setIsOpen(true); }}
          onMouseDown={(e) => {
            if (disabled) return;
            e.preventDefault();
            e.stopPropagation();
            ignoreNextOutsideClick.current = true;
            setIsOpen(!isOpen);
            if (!isOpen) setHighlightedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          data-testid={testId}
        >
          <span>{value[optionKey] || options[0]?.[optionKey] || placeholder}</span>
          <div>
            <DropdownIcon isOpen={isOpen} />
          </div>
        </div>
        {isOpen && options.length > 0 && (
          <div className={styles.dropdown}>
            {options.map((option, index) => (
              <div
                key={option[optionKey]+index}
                className={`${styles.dropdownOption} ${index === highlightedIndex ? styles.highlighted : ''}`}
                onClick={() => { onChange(option[actualValueKey]); setIsOpen(false); setHighlightedIndex(-1); }}
                onMouseEnter={() => setHighlightedIndex(index)}
              >
                {option[optionKey]}
              </div>
            ))}
          </div>
        )}
        {errorMessage && <div className={styles.inputErrorText}>{errorMessage}</div>}
      </div>
    </div>
  );
}
