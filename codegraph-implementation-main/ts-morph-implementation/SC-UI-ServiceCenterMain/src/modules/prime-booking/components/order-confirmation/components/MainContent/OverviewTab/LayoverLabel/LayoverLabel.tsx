import React from 'react';
import { Icon } from '@nevioservicecenter/design-system';
import type { LayoverLabelProps } from '../../../../types';
import * as styles from './LayoverLabel.css';

export function LayoverLabel({ layoverDisplay }: LayoverLabelProps) {
  if (!layoverDisplay) return null;

  return (
    <div className={styles.layoverContainer}>
      <div className={styles.layoverLine} />
      <div className={styles.layoverText}>
        <Icon variant="timer" />
        {layoverDisplay}
      </div>
      <div className={styles.layoverLine} />
    </div>
  );
}
