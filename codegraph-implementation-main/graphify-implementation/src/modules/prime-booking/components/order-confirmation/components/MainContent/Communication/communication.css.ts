import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const container = style({
  display: 'flex',
  gap: '24px',
  padding: '16px',
  backgroundColor: '#ffffff',
});

export const leftPanel = style({
  flex: '0 0 310px',
  padding: '16px',
  backgroundColor: '#ffffff',
  borderRight: '1px solid #d1d5db',
});

export const rightPanel = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  padding: '16px',
});

// Left Panel Styles
export const docTypeTextRow = style({
  marginBottom: '16px',
});

export const docTypeText = style({
  fontSize: themeVars.fontSize.medium,
  fontWeight: 600,
  color: '#111827',
});

export const filterDropdownWrapper = style({
  marginBottom: '16px',
});

export const viewByLabelBold = style({
  fontSize: '14px',
  fontWeight: 700,
  color: '#111827',
});

export const viewByRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  marginBottom: '20px',
});

export const viewByLabel = style({
  fontSize: '14px',
  fontWeight: 500,
  color: '#111827',
});

export const radioOption = style({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '14px',
  color: '#111827',
  cursor: 'pointer',
});

export const documentGroup = style({
  marginBottom: '20px',
});

export const groupHeader = style({
  fontSize: '14px',
  fontWeight: 600,
  color: '#111827',
  marginBottom: '12px',
  paddingBottom: '8px',
  borderBottom: '1px solid #e5e7eb',
});

export const groupCount = style({
  fontSize: '12px',
  fontWeight: 400,
  color: '#6b7280',
});

export const checkboxRow = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '10px',
  marginBottom: '10px',
});

export const checkboxLabel = style({
  fontSize: '13px',
  color: '#111827',
});

export const docDetails = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
});

export const docId = style({
  fontSize: '13px',
  fontWeight: 500,
  color: '#111827',
});

export const docPassenger = style({
  fontSize: '12px',
  color: '#6b7280',
});

// Right Panel Styles
export const toasterWrapper = style({
  marginBottom: '16px',
});

export const recipientHeader = style({
  fontSize: '16px',
  fontWeight: 600,
  color: '#111827',
  marginBottom: '8px',
  marginTop: '8px',
});

export const recipientRow = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '12px',
  marginBottom: '16px',
});

export const recipientDetails = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

export const recipientName = style({
  fontSize: '14px',
  fontWeight: 600,
  color: '#111827',
});

export const recipientEmail = style({
  fontSize: '13px',
  color: '#6b7280',
});

export const radioInput = style({
  cursor: 'pointer',
  accentColor: '#3b82f6',
});

export const checkboxInput = style({
  marginTop: '3px',
  cursor: 'pointer',
  accentColor: '#3b82f6',
  width: '16px',
  height: '16px',
});
