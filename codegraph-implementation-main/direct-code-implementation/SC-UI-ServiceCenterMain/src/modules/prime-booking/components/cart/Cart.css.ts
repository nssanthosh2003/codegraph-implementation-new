import { style } from '@vanilla-extract/css';
import { themeVars } from '@nevioservicecenter/design-system/theme';

export const container = style({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  borderRadius: '8px',
  overflow: 'hidden',
});

export const header = style({
  padding: '11px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderBottom: '1px solid var(--border-color)',
  backgroundColor: '#F2F2F2',
  height: '35px'
});

export const headerLeft = style({
  display: 'flex',
  alignItems: 'center',
  gap: '2px',
});

export const cartTitle = style({
  fontSize: '14px',
  fontWeight: '700',
  color: '#1f2937',
});

export const cartBadge = style({
  backgroundColor: '#ef4444',
  color: 'white',
  fontSize: '10px',
  fontWeight: 'bold',
  borderRadius: '50%',
  width: '16px',
  height: '16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const content = style({
  flex: 1,
  overflowY: 'auto',
  overflowX: 'hidden',
  border: '1px solid transparent',
  backgroundColor: 'white',
  scrollbarWidth: 'none'
});

export const emptyCart = style({
  padding: '16px',
  textAlign: 'center',
  color: '#6b7280',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
});

export const emptyCartIcon = style({
  marginBottom: '16px',
  color: '#F2F2F2',
  filter: 'brightness(0) saturate(100%) invert(97%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(97%) contrast(97%)',
});

export const emptyCartText = style({
  fontSize: '14px',
});

export const emptyCartSubtext = style({
  fontSize: '12px',
  color: '#9ca3af',
  marginTop: '4px',
});

export const cartContent = style({
  padding: '4px',
});

export const fareSummary = style({
  borderTop: '1px solid #e5e7eb',
})

export const divider = style({
  width: '100%',
  height: '0.5px',
  backgroundColor: '#CCCCCC',
})


export const deletePopupContainer = style({
	position: 'fixed',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
	zIndex: 1100,
})

export const deletePopupOverlay = style({
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.35)',
  zIndex: 1099,
})

export const deletePopupCard = style({
	width: '313px',
	maxWidth: 'calc(100vw - 32px)',
	backgroundColor: '#FFFFFF',
	border: '1px solid #E2E8F0',
	borderRadius: '8px',
	padding: '18px 20px',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	gap: '12px',
	boxShadow: '0 12px 32px rgba(9, 30, 66, 0.24)',
})

export const deleteIconBox = style({
	width: '20px',
	height: '24px',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
})

export const deleteMessageText = style({
	fontFamily: themeVars.font.heading,
	margin: 0,
	textAlign: 'center',
	fontSize: "16px",
	fontWeight: '600',
	lineHeight: '1.45',
	color: themeVars.color.body,
})

export const deletePopupActions = style({
	width: '100%',
	display: 'flex',
	justifyContent: 'center',
	gap: '10px',
	paddingTop: '4px',
})
