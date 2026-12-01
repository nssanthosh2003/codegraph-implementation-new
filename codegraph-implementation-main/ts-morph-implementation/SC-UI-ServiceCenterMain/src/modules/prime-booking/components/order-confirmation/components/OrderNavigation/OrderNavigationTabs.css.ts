/**
 * Order Navigation Tabs Styles
 * 
 * CSS-in-JS styles for the OrderNavigationTabs component using vanilla-extract.
 */

import { style } from '@vanilla-extract/css';

export const navigationTabs = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
  width: '100%'
});

export const tabsList = style({
  display: 'flex',
  gap: '0.5rem'
});

export const tab = style({
  padding: '0.75rem 1.5rem',
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  fontSize: '0.875rem',
  fontWeight: '500',
  color: '#6b7280',
  transition: 'all 0.2s ease',
  
  ':hover': {
    color: '#374151'
  }
});

export const tabText = style({
  display: 'inline-block',
  paddingBottom: '0.5rem',
  borderBottom: '2px solid transparent',
  transition: 'all 0.2s ease'
});

export const activeTabText = style({
  borderBottom: `2px solid ${themeVars.color.primary1}`
});

export const activeTab = style({
  color: themeVars.color.primary1
});

export const inactiveTab = style({
  color: '#6b7280'
});

export const tabContent = style({
  padding: '1.5rem 0',
  minHeight: '200px'
});

export const indicator = style({
  position: 'absolute',
  bottom: '-2px',
  height: '2px',
  backgroundColor: themeVars.color.primary1,
  transition: 'all 0.3s ease'
});