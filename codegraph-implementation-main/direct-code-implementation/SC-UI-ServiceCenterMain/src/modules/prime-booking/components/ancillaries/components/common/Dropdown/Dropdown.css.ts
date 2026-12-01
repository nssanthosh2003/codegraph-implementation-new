import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";
import { calc } from "@vanilla-extract/css-utils";
import { recipe } from "@vanilla-extract/recipes";

export const container = recipe({
  base: {
    position: 'relative',
    width: '100%',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    vars: {
      '--field-font-size': themeVars.fontSize.medium,
      '--field-height': calc.multiply(calc.add('var(--field-font-size)', '4px'), 2),
    },
  },
  variants: {
    size: {
      small: { vars: { '--field-font-size': themeVars.fontSize.small } },
      medium: { vars: { '--field-font-size': themeVars.fontSize.medium } },
      large: { vars: { '--field-font-size': themeVars.fontSize.large } },
    },
  },
});

export const label = style({
  color: themeVars.color.body,
  display: 'block',
  fontSize: 'var(--field-font-size)',
  marginBottom: '4px',
  width: '100%',
  boxSizing: 'border-box',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

export const required = style({
  color: '#DF3127',
  marginLeft: '0.2em',
});

export const input = style({
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: '#FFFFFF',
  color: themeVars.color.body,
  border: `1px solid ${themeVars.border.color}`,
  borderRadius: `clamp(0rem,${themeVars.border.radius},0.5rem)`,
  padding: '0 0.7em',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  fontWeight: 500,
  fontSize: 'var(--field-font-size)',
  height: 'var(--field-height)',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

export const inputDisabled = style({
  cursor: 'not-allowed',
  opacity: 0.5,
});

export const inputError = style({
  borderColor: '#DF3127',
});

export const inputErrorText = style({
  color: '#DF3127',
  fontSize: 'var(--field-font-size)',
  marginTop: '4px',
  width: '100%',
  wordBreak: 'break-word',
  whiteSpace: 'normal',
  overflowWrap: 'break-word',
  display: 'block',
  overflow: 'visible',
  textOverflow: 'clip',
});

export const dropdown = style({
  position: 'absolute',
  left: 0,
  right: 0,
  backgroundColor: '#FFFFFF',
  border: 'none',
  borderRadius: `clamp(0rem,${calc.multiply(themeVars.border.radius, 2)},0.5rem)`,
  boxShadow: themeVars.boxShadow,
  zIndex: 9999,
  maxHeight: '200px',
  overflowY: 'auto',
  scrollbarWidth: 'none',
});

export const dropdownOption = style({
  padding: '8px 12px',
  cursor: 'pointer',
  fontSize: 'var(--field-font-size)',
  whiteSpace: 'normal',
  wordWrap: 'break-word',
  overflowWrap: 'break-word',
  lineHeight: '1.4',
  ':hover': {
    fontWeight: 'bold',
  },
});

export const highlighted = style({
  backgroundColor: themeVars.color.primary3,
});
