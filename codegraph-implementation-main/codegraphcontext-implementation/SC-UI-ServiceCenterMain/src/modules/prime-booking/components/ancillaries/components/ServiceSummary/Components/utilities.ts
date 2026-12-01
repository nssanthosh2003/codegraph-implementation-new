function pluralizeLastWord(value: string): string {
	return value.replace(/(\b[\w-]+)\s*$/, matchedWord => {
		return matchedWord.toLowerCase().endsWith('s') ? matchedWord : `${matchedWord}s`
	})
}

function normalizeBundleSpacing(value: string): string {
	const parts = value
		.split(/\s*\+\s*/)
		.map(part => part.trim())
		.filter(Boolean)

	if (parts.length <= 1) {
		return value.trim()
	}

	return parts.join(' + ')
}

export function formatSummaryItem(item: string): string {
	const trimmedItem = item.trim()
	const quantityMatch = trimmedItem.match(/^(\d+)\s+(.+)$/)

	if (!quantityMatch) {
		return normalizeBundleSpacing(trimmedItem)
	}

	const quantity = Number.parseInt(quantityMatch[1], 10)
	let label = normalizeBundleSpacing(quantityMatch[2])

	if (quantity > 1) {
		const bundleParts = label.split(' + ')

		if (bundleParts.length > 1) {
			bundleParts[0] = pluralizeLastWord(bundleParts[0])
			label = bundleParts.join(' + ')
		} else {
			label = pluralizeLastWord(label)
		}
	}

	return `${quantity} ${label}`
}