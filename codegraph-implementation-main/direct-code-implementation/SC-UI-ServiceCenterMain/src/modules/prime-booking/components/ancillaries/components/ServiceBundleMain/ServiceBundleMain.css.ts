
import { themeVars } from "@nevioservicecenter/design-system/theme";
import { globalStyle, style } from "@vanilla-extract/css";

export const serviceBundleMainContainer = style({
    gridColumn: "2 / 4",
    height: "254px",
    overflowY: "auto",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    marginTop: "10px",
    selectors: {
        "&::-webkit-scrollbar": {
            display: "none",
        },
    },
});

export const table = style({
    width: '100%',
    borderCollapse: 'collapse',
    fontFamily: themeVars.font.body,
    fontSize: themeVars.fontSize.medium,
    color: '#1A1A1A',
    marginRight: "12px",
    marginLeft: "12px"
});

export const bundleHeader = style({
    fontWeight: "bold",
    fontSize: themeVars.fontSize.medium,
    fontFamily: themeVars.font.body,
    color: '#1A1A1A',
    marginLeft: "12px",
    paddingBottom: "8px",
    paddingTop: "10px"
});

export const paxNameCol = style({
    width: "25%"
});

export const paxTypeCol = style({
    width: "15%"
});

export const serviceAvailCol = style({
    width: "35%"
});

export const priceCol = style({
    width: "25%"
});

export const tableHeader = style({
    backgroundColor: themeVars.color.primary3
});

export const headerCell = style({
    position: "relative",
    backgroundColor: "transparent",
    textAlign: "left",
    selectors: {
        "&:not(:last-child)::after": {
            content: '""',
            position: 'absolute',
            right: 0,
            top: '20%',
            bottom: '20%',
            width: '1px',
            backgroundColor: '#CCCCCC',
        },
    },
});

export const borderBottomCell = style({
    borderBottom: "1px solid #CCCCCC"
});

export const tableRecords = style({});

globalStyle(`${tableRecords} td`, {
    borderBottom: '1px solid #CCCCCC',
});

export const tableCell = style({
    borderRight: "1px solid #CCCCCC",
    selectors: {
        "&:first-child": {
            borderRight: "1px solid transparent"
        }
    }
});

export const footerContainer = style({
    gridColumn: "2 / 4",
    display: "flex",
    gap: "10px",
    justifyContent: "flex-end",
    padding: "10px 10px 10px 0px",
    flexShrink: 0,
});

export const availabilityContainer = style({
    display: 'flex',
    justifyContent: 'flex-start',
    gap: '10px',
    fontWeight: 500
})

export const conflictLabel = style({
    display: 'inline-block',
    maxWidth: '120px',
    minWidth: '120px',
    border: "1px solid #FF8838",
    borderRadius: "4px",
    backgroundColor: "#FFF3EA",
    fontSize: '10px',
    padding: '2px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    verticalAlign: 'middle',
})

export const warningBorder = style({
    borderLeft: "3px solid #F5A623"
})