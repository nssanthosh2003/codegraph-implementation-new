// App header + booking-steps chrome + journey bar that sit above the ancillary scroll container.
const CHROME_OFFSET = "210px";

/** Height of the scrollport the ancillary step renders into. */
export const ANCILLARY_VIEWPORT = `calc(100dvh - ${CHROME_OFFSET})`;

/** Strip of the Service Summary that stays visible before the user scrolls. */
const SUMMARY_PEEK = "40px";

/** Service grid fills the scrollport minus the summary peek strip. */
export const ANCILLARY_GRID_HEIGHT = `max(280px, calc(100dvh - ${CHROME_OFFSET} - ${SUMMARY_PEEK}))`;

/** Summary fills the whole scrollport once scrolled to the bottom, so it stops under the journey bar. */
export const SUMMARY_PANEL_HEIGHT = `max(320px, ${ANCILLARY_VIEWPORT})`;
