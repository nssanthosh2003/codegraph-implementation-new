import { themeVars } from "@nevioservicecenter/design-system/theme";
import { globalStyle, style } from "@vanilla-extract/css";

export const overlay = style({
  position: 'fixed',
  top: 0,
  left: 0,
  bottom: 0,
  right: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingTop: '29vh',
  zIndex: 9999
});

export const Container = style({
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
    padding: "20px",
    width: "380px",
    maxWidth: "90vw",
    height: "auto",
    alignSelf: "center",
})

globalStyle(`${Container} > div`, {
    width: "100%",
    height: "auto",
})

export const Header = style({
    fontFamily: themeVars.font.heading,
    fontSize: themeVars.fontSize.large,
    textAlign: "center",
    fontWeight: "bold",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
    width: "100%",
})

export const CloseButton = style({
    position: "absolute",
    top: 0,
    right: 0,
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 0,
    lineHeight: 1,
})

globalStyle(`${Header} > img`, {
    width: "30px",
    height: "30px",
});

export const PerPaxItemContainer = style({
    width: "100%",
    selectors: {
        "&:not(:last-child)": {
            borderBottom: "1px solid #CCCCCC",
            marginBottom: "5px"
        },
    },
})
export const ConflictsContainer = style({
    marginTop: "18px",
    width: "100%",
    border: "1px solid #CCCCCC",
    padding: "10px 15px",
    minHeight: "170px",
    maxHeight: "250px",
    overflowY: "auto",
    scrollbarWidth: "thin",
});

export const PaxName = style({
    fontFamily: themeVars.font.heading,
    fontSize: themeVars.fontSize.medium,
    fontWeight: "bold",
    color: "#1A1A1A",
    paddingBottom: "5px"
});

export const ConflictResolveItem = style({
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    width: "100%",
    fontFamily: themeVars.font.body,
    fontSize: themeVars.fontSize.small,
    color: "#1A1A1ACC",
    paddingBottom: "10px"
});

export const FlightLabel = style({
    fontWeight: "bold"
});

export const ServiceName = style({
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "195px",
    cursor: "default",
})

export const NewServicePrice = style({
    fontWeight: "bold"
});

export const ExstServContainer = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between"
});

export const StrikeThrough = style({
    textDecoration: "line-through",
    textDecorationColor: "#DF3127"
})

export const ButtonContainer = style({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "25px",
    paddingTop: "18px",
})