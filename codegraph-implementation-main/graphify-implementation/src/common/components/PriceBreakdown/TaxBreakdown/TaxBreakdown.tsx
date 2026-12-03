import { useState } from 'react';
import * as styles from './TaxBreakdown.css';
import { Taxes } from '../PriceBreakdown.model';

interface TaxBreakdown {
    total: string
    datalist: Taxes[]
}

export function TaxBreakdown({total , datalist}: TaxBreakdown) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.container}>
      <button
        className={styles.header}
        aria-expanded={open}
        aria-controls="taxes-list"
        type="button"
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.headerText}>
          <svg className={styles.icon} xmlns="http://www.w3.org/2000/svg" style={open?{rotate: '180deg'}:{}} height="10px" viewBox="240 -640 520 296" width="10px">
            <path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"/>
          </svg>
          Taxes
        </span>
        <span>{total}</span>
      </button>
      {open && (
        <div id="taxes-list" className={styles.list}>
          {datalist.map((item, idx) => (
            <div className={styles.row} key={idx}>
              <span className={styles.name}>{item.name}</span>
              <span className={styles.amount}>{item.amount}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
