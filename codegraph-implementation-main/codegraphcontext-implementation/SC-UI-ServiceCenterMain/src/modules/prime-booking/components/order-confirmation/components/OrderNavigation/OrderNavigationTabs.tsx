import React, { useRef } from 'react';
import { useI18n } from '@/common/contexts/i18n-context';
import * as styles from './OrderNavigationTabs.css';

interface OrderNavigationTabsProps {
  navbarTab: 'Products' | 'Payment' ;
  onTabChange?: (tab: 'Products' | 'Payment' ) => void;
}

const OrderNavigationTabs: React.FC<OrderNavigationTabsProps> = ({
  navbarTab,
  onTabChange
}) => {
  const { getHomeLabel } = useI18n();
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const tabs: ('Products' | 'Payment' )[] = ['Products', 'Payment'];

  const handleTabClick = (tab: 'Products' | 'Payment' ) => {
    if (onTabChange && typeof onTabChange === 'function') {
      onTabChange(tab);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    let newIndex = index;
    
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        newIndex = index > 0 ? index - 1 : tabs.length - 1;
        break;
      case 'ArrowRight':
        event.preventDefault();
        newIndex = index < tabs.length - 1 ? index + 1 : 0;
        break;
      case 'Home':
        event.preventDefault();
        newIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        newIndex = tabs.length - 1;
        break;
      default:
        return;
    }
    
    tabsRef.current[newIndex]?.focus();
  };

  return (
    <nav className={styles.navigationTabs} aria-label="Order navigation">
      <div 
        className={styles.tabsList}
        role="tablist"
        aria-label="Order sections"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab}
            ref={el => tabsRef.current[index] = el}
            onClick={() => handleTabClick(tab)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`${styles.tab} ${
              navbarTab === tab ? styles.activeTab : styles.inactiveTab
            }`}
            role="tab"
            aria-selected={navbarTab === tab}
            aria-controls={`${tab.toLowerCase()}-panel`}
            id={`${tab.toLowerCase()}-tab`}
            tabIndex={navbarTab === tab ? 0 : -1}
          >
            <span className={`${styles.tabText} ${navbarTab === tab ? styles.activeTabText : ''}`}>
              {tab}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default OrderNavigationTabs; 