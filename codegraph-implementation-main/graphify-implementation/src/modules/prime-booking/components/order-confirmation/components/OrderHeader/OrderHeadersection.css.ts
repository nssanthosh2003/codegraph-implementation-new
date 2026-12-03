import { themeVars } from "@nevioservicecenter/design-system/theme";
import { style } from "@vanilla-extract/css";

export const headerContainer = style({
  display: "flex",
  flexDirection: "column",
  gap: "0",
  marginBottom: themeVars.spacing.medium,
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  flex: "1 1 auto",
  "@media": {
    "screen and (max-width: 1200px)": {
      marginBottom: themeVars.spacing.small,
    },
    "screen and (max-width: 768px)": {
      marginBottom: themeVars.spacing.xsmall,
    },
  },
});

export const orderHeader = style({
  display: "flex",
  justifyContent: "space-between",
  flexDirection: "row",
  borderBottom: "none",
  backgroundColor: themeVars.color.background,
  width: "100%",
  minHeight: "fit-content",
  flex: "0 0 auto",
  gap: "0.75rem",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 1200px)": {
      padding: themeVars.spacing.small,
      flexDirection: "column",
      gap: themeVars.spacing.small,
    },
    "screen and (max-width: 768px)": {
      padding: themeVars.spacing.xsmall,
      gap: themeVars.spacing.xsmall,
    },
    "screen and (max-width: 480px)": {
      padding: `${themeVars.spacing.xsmall} ${themeVars.spacing.xxsmall}`,
    },
  },
});

export const orderStats = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  padding: `${themeVars.spacing.medium} ${themeVars.spacing.medium}`,
  borderTop: "1px solid #CCCCCC",
  borderRadius: `0 0 ${themeVars.border.radius} ${themeVars.border.radius}`,
  gap: "1.25rem",
  minHeight: "fit-content",
  flexWrap: "wrap",
  width: "100%",
  flex: "0 0 auto",
  "@media": {
    "screen and (max-width: 1200px)": {
      padding: themeVars.spacing.small,
      gap: "1rem",
      minHeight: "50px",
    },
    "screen and (max-width: 768px)": {
      padding: themeVars.spacing.xsmall,
      gap: "0.75rem",
      minHeight: "45px",
      flexDirection: "column",
      alignItems: "flex-start",
    },
    "screen and (max-width: 480px)": {
      padding: `${themeVars.spacing.xsmall} ${themeVars.spacing.xxsmall}`,
      gap: "0.5rem",
    },
  },
});

export const statItem = style({
  display: "flex",
  alignItems: "center",
  gap: "0.625rem",
  fontSize: "0.75rem",
  color: "#374151",
  fontWeight: "600",
  backgroundColor: themeVars.color.primary3,
  borderRadius: "0.5rem",
  padding: "0.375rem 0.625rem",
  flex: "0 0 auto",
  minWidth: "fit-content",
  "@media": {
    "screen and (max-width: 1200px)": {
      fontSize: "0.7rem",
      padding: "0.3rem 0.5rem",
      gap: "0.5rem",
    },
    "screen and (max-width: 768px)": {
      fontSize: "0.65rem",
      padding: "0.25rem 0.4rem",
      gap: "0.4rem",
      borderRadius: "0.375rem",
    },
    "screen and (max-width: 480px)": {
      fontSize: "0.6rem",
      padding: "0.2rem 0.35rem",
      gap: "0.3rem",
    },
  },
});

export const statText = style({
  fontSize: "12px",
  color: "#374151",
  fontWeight: "500",
});

export const totalPrice = style({
  fontSize: "16px",
  fontWeight: "400",
  color: "#111827",
  marginLeft: "auto",
  paddingLeft: "20px",
});
export const totalLabel = style({
  fontWeight: "400",
});

export const totalValue = style({
  fontWeight: "600",
});
export const orderInfo = style({
  display: "flex",
  alignItems: "center",
  gap: themeVars.spacing.small,
  marginBottom: "0",
  flex: "1 1 45%",
  minWidth: 0,
  maxWidth: "50%",
  "@media": {
    "screen and (max-width: 1200px)": {
      gap: themeVars.spacing.xsmall,
      flexWrap: "wrap",
    },
    "screen and (max-width: 768px)": {
      gap: themeVars.spacing.xxsmall,
      flexDirection: "column",
      alignItems: "flex-start",
    },
  },
});

export const successIcon = style({
  backgroundColor: "#3A662E",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "start",
  marginTop: "2px",
});

export const refundedIcon = style({
  width: "1rem",
  height: "1rem",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "start",
  marginTop: "3px",
});

export const orderTitle = style({
  fontSize: themeVars.fontSize.large,
  fontWeight: 600,
  color: themeVars.color.secondary,
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  flex: "0 0 auto",
  "@media": {
    "screen and (max-width: 1200px)": {
      fontSize: themeVars.fontSize.medium,
    },
    "screen and (max-width: 768px)": {
      fontSize: themeVars.fontSize.small,
      flexDirection: "column",
      alignItems: "flex-start",
      gap: themeVars.spacing.xxsmall,
    },
    "screen and (max-width: 480px)": {
      fontSize: "0.875rem",
    },
  },
});

export const orderId = style({
  fontWeight: 700,
  fontSize: "18px",
  padding: `${themeVars.spacing.small} ${themeVars.spacing.small}`,
  paddingBottom: "0",
});

export const statusBadge = style({
  fontWeight: 700,
  color: "#043B01",
  fontSize: themeVars.fontSize.medium,
  display: "flex",
});

export const pnr = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.secondary,
  fontWeight: 700,
  paddingLeft: "5px",
});

export const pnrLink = style({
  fontSize: themeVars.fontSize.small,
  color: themeVars.color.primary,
  fontWeight: 700,
  paddingLeft: "5px",
  textDecoration: "underline",
  cursor: "pointer",
  ":hover": {
    color: themeVars.color.primaryHover,
    textDecoration: "underline",
  },
  ":focus": {
    outline: `2px solid ${themeVars.color.primary}`,
    outlineOffset: "2px",
  },
});

export const pnrContainer = style({
  display: "flex",
  alignItems: "center",
  fontSize: themeVars.fontSize.small,
  fontWeight: 700,
  paddingLeft: "5px",
  marginTop: "4px",
});

export const statusText = style({
  fontSize: themeVars.fontSize.medium,
  color: "#043B01",
});
export const pnrText = style({
  color: "#1A1A1A",
  textDecorationColor: themeVars.color.primary1,
  cursor: "pointer",
  fontWeight: 600,
});

export const ardLink = style({
  fontSize: themeVars.fontSize.medium,
  color: "#0C66E1",
  textDecoration: "none",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  marginBottom: "3px",
  gap: "2px",
  ":hover": {
    color: "#6B7280",
  },
  ":focus": {
    outline: `2px solid #9CA3AF`,
    outlineOffset: "2px",
  },
});

export const dateInfo = style({
  display: "flex",
  flexDirection: "column",
  textAlign: "left",
  gap: "0.125rem",
  flex: "0 0 auto",
  minWidth: "fit-content",
  width: "auto",
  "@media": {
    "screen and (max-width: 1200px)": {
      gap: "0.1rem",
    },
    "screen and (max-width: 768px)": {
      textAlign: "left",
      gap: "0.05rem",
    },
  },
});

export const dateItem = style({
  fontSize: themeVars.fontSize.medium,
  lineHeight: "1.4",
  display: "flex",
  justifyContent: "space-between",
  gap: "8px",
  whiteSpace: "nowrap",
  minWidth: "max-content",
});

export const dateLabel = style({
    fontWeight: '400',
    color: '#1A1A1A'
});

export const dateValue = style({
  fontWeight: "600",
  color: "#111827",
  marginLeft: "4px",
});

export const agentInfo = style({
  display: "flex",
  flexDirection: "column",
  textAlign: "right",
  flex: "0 0 auto",
  minWidth: 0,
  "@media": {
    "screen and (max-width: 768px)": {
      textAlign: "left",
    },
  },
});

export const agentInfoRow = style({
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "1rem",
  minWidth: 0,
  whiteSpace: "nowrap",
  "@media": {
    "screen and (max-width: 768px)": {
      flexDirection: "column",
      alignItems: "flex-start",
      gap: "2px",
    },
  },
});

export const paymentStatusInline = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "4px",
  fontSize: themeVars.fontSize.medium,
  minWidth: "170px",
  paddingTop:"1.5px"
});

export const inlineLabel = style({
    color: '#1A1A1A',
    fontWeight: 400
});

export const inlineValue = style({
  color: "#1A1A1A",
  fontWeight: 700,
});

export const paymentStatusSuccess = style({
  color: "#3A662E;",
  backgroundColor: "#C8FEC0",
  padding: "1px 3px 1px 3px",
});

export const paymentStatusPending = style({
  color: "#EF4444",
});

export const paymentStatusRefunded = style({
  color: "#3A662E",
});

export const creationInfo = style({
    fontSize: themeVars.fontSize.medium,
    color: '#1A1A1A',
    whiteSpace: 'nowrap',
    minWidth: 0
});

export const posValue = style({
    fontWeight: 400
});

// New paired layout styles
export const orderHeaderContent = style({
  display: "flex",
  alignItems: "flex-start",
  width: "100%",
  "@media": {
    "screen and (max-width: 1200px)": {
      gap: themeVars.spacing.small,
      flexWrap: "wrap",
    },
    "screen and (max-width: 768px)": {
      flexDirection: "column",
      gap: themeVars.spacing.small,
    },
  },
});

export const pairsContainer = style({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  paddingLeft: "4px",
  flex: 1,
  // gap: themeVars.spacing.large,
  width: "100%",
  "@media": {
    "screen and (max-width: 1200px)": {
      gap: themeVars.spacing.medium,
      justifyContent: "space-between",
    },
    "screen and (max-width: 768px)": {
      flexDirection: "column",
      gap: themeVars.spacing.small,
    },
  },
});

export const rightPairsGroup = style({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "flex-end",
  gap: `calc(${themeVars.spacing.large} + ${themeVars.spacing.medium})`,
  marginLeft: "auto",
  "@media": {
    "screen and (max-width: 1200px)": {
      gap: `calc(${themeVars.spacing.large} + ${themeVars.spacing.small})`,
    },
    "screen and (max-width: 768px)": {
      width: "100%",
      flexDirection: "column",
      gap: themeVars.spacing.small,
      alignItems: "flex-start",
      marginLeft: "0",
    },
  },
});

export const pairColumn = style({
  display: "flex",
  flexDirection: "column",
  gap: "0.4rem",
  minWidth: 0,
  flex: "0 0 auto",
  textAlign: "left",
  "@media": {
    "screen and (max-width: 768px)": {
      width: "100%",
      gap: "0.25rem",
    },
  },
});

export const pairColumnFirst = style({
  display: "flex",
  flexDirection: "column",
  gap: "0.1rem",
  minWidth: 0,
  flex: "0 0 auto",
  textAlign: "left",
  "@media": {
    "screen and (max-width: 768px)": {
      width: "100%",
      gap: "0.25rem",
    },
  },
});

export const pairAlignEnd = style({
  alignItems: "flex-end",
  textAlign: "right",
  "@media": {
    "screen and (max-width: 768px)": {
      alignItems: "flex-start",
      textAlign: "left",
    },
  },
});

export const pairRow = style({
  display: "flex",
  alignItems: "center",
  fontSize: themeVars.fontSize.medium,
  lineHeight: "0.8",
  paddingTop:"0.5px",
  whiteSpace: "nowrap",
  "@media": {
    "screen and (max-width: 1200px)": {
      fontSize: "0.75rem",
    },
    "screen and (max-width: 768px)": {
      fontSize: "0.7rem",
      flexWrap: "wrap",
      whiteSpace: "normal",
    },
  },
});

export const pairFirstRow = style({
  fontWeight: 600,
  color: themeVars.color.secondary,
  fontSize: "18px",
  "@media": {
    "screen and (max-width: 1200px)": {
      fontSize: themeVars.fontSize.small,
    },
    "screen and (max-width: 768px)": {
      fontSize: "0.8rem",
    },
  },
});

export const pairSecondRow = style({
  fontWeight: 400,
  color: "#6B7280",
  fontSize: themeVars.fontSize.medium,
  "@media": {
    "screen and (max-width: 1200px)": {
      fontSize: "0.75rem",
    },
    "screen and (max-width: 768px)": {
      fontSize: "0.7rem",
    },
  },
});

export const pairLabel = style({
  fontWeight: 500,
  color: "#6B7280",
});

export const pairValue = style({
  fontWeight: 600,
  color: "#111827",
});

export const idWithCopy = style({
  display: "flex",
  alignItems: "center",
  gap: "0.25rem",
  // marginBottom: themeVars.spacing.small,
  marginLeft: themeVars.spacing.small,
});

export const copyButton = style({
  padding: "0.125rem",
  marginBottom: themeVars.spacing.small,
  backgroundColor: "transparent",
  border: "none",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  ":hover": {
    opacity: 0.7,
  },
  ":focus": {
    outline: `2px solid ${themeVars.color.primary}`,
    outlineOffset: "2px",
  },
});

export const refreshButton = style([
  copyButton,
  {
    transform: "scaleX(-1)",
  },
]);

export const ardLinkInline = style({
  fontSize: themeVars.fontSize.medium,
  color: "#9CA3AF",
  textDecoration: "none",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "0.25rem",
  ":hover": {
    color: "#6B7280",
  },
  ":focus": {
    outline: `2px solid #9CA3AF`,
    outlineOffset: "2px",
  },
  "@media": {
    "screen and (max-width: 768px)": {
      fontSize: "0.7rem",
    },
  },
});

export const paymentStatusBadgeInline = style({
  fontWeight: 700,
  fontSize: themeVars.fontSize.medium,
  padding: "0.25rem 0.5rem",
  borderRadius: themeVars.border.radius,
  display: "inline-block",
  "@media": {
    "screen and (max-width: 768px)": {
      fontSize: "0.7rem",
      padding: "0.2rem 0.4rem",
    },
  },
});

export const paymentStatusSuccessInline = style({
  color: "#22C55E",
  backgroundColor: "#F0FDF4",
  border: "1px solid #22C55E",
});

export const paymentStatusPendingInline = style({
  color: "#EF4444",
  backgroundColor: "#FEF2F2",
  border: "1px solid #EF4444",
});

export const channelText = style({
  fontWeight: 400,
  color: "#6B7280",
});

export const channelValue = style({
  fontWeight: 600,
  color: themeVars.color.secondary,
});
