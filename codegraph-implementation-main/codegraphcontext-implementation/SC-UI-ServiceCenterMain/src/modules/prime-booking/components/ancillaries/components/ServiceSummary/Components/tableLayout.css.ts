import { style } from '@vanilla-extract/css'
import { themeVars } from '@nevioservicecenter/design-system/theme'

/**
 * Single source of truth for the ServiceSummary table column widths.
 * Apply this class to the row wrapper in FilterRow and ServiceTable
 * so filter dropdowns and table columns share identical column boundaries.
 *
 * Columns (left → right):
 *   1. Checkbox      — 24px  (fixed)
 *   2. Name          — minmax(140px, 1.5fr)
 *   3. Service       — minmax(150px, 2fr)
 *   4. Code          — minmax(80px, 0.8fr)
 *   5. Bound/Segment — minmax(120px, 1.2fr)
 *   6. Flight        — minmax(100px, 1fr)
 *   7. Price         — minmax(80px, 0.8fr)
 *   8. Action        — 70px  (fixed)
 */
export const tableGrid = style({
	display: 'grid',
	gridTemplateColumns:
		'24px minmax(140px, 1.5fr) minmax(150px, 2fr) minmax(80px, 0.8fr) minmax(120px, 1.2fr) minmax(100px, 1fr) minmax(80px, 0.8fr) 70px',
	columnGap: themeVars.spacing.medium,
	alignItems: 'center',

	'@media': {
		'screen and (max-width: 1024px)': {
			gridTemplateColumns:
				'24px minmax(120px, 1.5fr) minmax(130px, 2fr) minmax(60px, 0.8fr) minmax(100px, 1.2fr) minmax(80px, 1fr) minmax(60px, 0.8fr) 60px',
			columnGap: themeVars.spacing.small,
		},
	},
})
