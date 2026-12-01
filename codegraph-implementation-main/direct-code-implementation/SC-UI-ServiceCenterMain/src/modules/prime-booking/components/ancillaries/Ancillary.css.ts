import { style } from "@vanilla-extract/css";
import {
  ANCILLARY_GRID_HEIGHT,
  ANCILLARY_VIEWPORT,
} from "./utils/layout.constants";

export const ancillaryContainer = style({
  display: "grid",
  width: "100%",
  minWidth: 0,
  // Row 1 = headers, row 2 = list (absorbs the slack), row 3 = footer.
  gridTemplateColumns: "minmax(150px, 1fr) minmax(0, 1fr) minmax(0, 1fr)",
  gridTemplateRows: "auto minmax(0, 1fr) auto",
  height: ANCILLARY_GRID_HEIGHT,
  "@media": {
    "(max-width: 1280px)": {
      gridTemplateColumns: "minmax(100px, 0.9fr) minmax(0, 1fr) minmax(0, 1fr)",
    },
    "(max-width: 1024px)": {
      gridTemplateColumns: "minmax(110px, 0.8fr) minmax(0, 1fr) minmax(0, 1fr)",
    },
    "(max-width: 768px)": {
      gridTemplateColumns: "minmax(92px, 0.7fr) minmax(0, 1fr) minmax(0, 1fr)",
      gridTemplateRows: "auto minmax(0, 1fr) auto",
      height: "max(360px, calc(100dvh - 280px))",
    },
  },
});

export const ancillaryListColumn = style({
  gridColumn: "2 / 4",
  minHeight: 0,
  overflowY: "auto",
  scrollbarWidth: "none",
  msOverflowStyle: "none",
  selectors: {
    "&::-webkit-scrollbar": {
      display: "none",
    },
  },
});

export const ancillaryListFullSpan = style({
  gridColumn: "1 / span 3",
});

export const ancillaryListWithResults = style({
  gridColumn: "2 / 4",
});

export const footerContainer = style({
  gridColumn: "2 / 4",
  display: "flex",
  gap: "10px",
  justifyContent: "flex-end",
  padding: "10px 10px 10px 0px",
  flexShrink: 0,
});
export const ancillaryWrapper = style({
  position: "relative"
})

export const disabledWrapper = style({
  pointerEvents: 'none',
  opacity: 0.6
})

export const layoutPlaceholderDiv = style({
  gridColumn: "1",
  borderRight: "1px solid #d1d5db"
})

export const ancillaryLayout = style({
  display: 'flex',
  flexDirection: 'column',
  minWidth: 0,
  minHeight: ANCILLARY_VIEWPORT,
  "@media": {
    "(max-width: 768px)": {
      minHeight: "max(360px, calc(100dvh - 280px))",
    },
  },
});

export const pssContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: ANCILLARY_GRID_HEIGHT,
  gap: '16px',
});

export const pssHeading = style({
  fontWeight: 'bold',
  fontSize: '16px',
  color: '#1A1A1A',
});

export const pssDescription = style({
  fontSize: '12px',
  color: '#1A1A1A',
  textAlign: 'center',
  maxWidth: '500px',
});

export const pssButton = style({
  width: '127px',
  height: '24px',
  color: 'white',
});
