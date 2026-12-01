import * as styles from './SummaryInfoBar.css'
import { formatSummaryItem } from './utilities'

interface SummaryInfoBarProps {
	items: string[]
}
export default function SummaryInfoBar({ items }: SummaryInfoBarProps) {
	return (
		<div className={styles.container}>
			<span className={styles.label}>Service Summary</span>
			{items.map((item, index) => (
				<span key={index} className={styles.badge}>
					{formatSummaryItem(item)}
				</span>
			))}
		</div>
	)
}
