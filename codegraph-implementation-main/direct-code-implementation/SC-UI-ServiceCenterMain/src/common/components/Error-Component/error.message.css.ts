import { style } from "@vanilla-extract/css";
import { themeVars } from "@nevioservicecenter/design-system/theme";

export const container = style({
	display: "flex",
	flexDirection: "column",
	alignItems: "center",
	justifyContent: "center",
	gap: "1rem",
	minHeight: "18rem",
	padding: "2rem 1.5rem",
	textAlign: "center",
	backgroundColor: themeVars.color.background,
});

export const heading = style({
	margin: 0,
	color: themeVars.color.body,
	fontSize: themeVars.fontSize.large,
	fontWeight: 600,
});

export const description = style({
	maxWidth: "32rem",
	margin: 0,
	color: themeVars.color.body,
	fontSize: themeVars.fontSize.medium,
	lineHeight: 1.5,
});


export const errorIcon = style({
    color: themeVars.color.body,
});