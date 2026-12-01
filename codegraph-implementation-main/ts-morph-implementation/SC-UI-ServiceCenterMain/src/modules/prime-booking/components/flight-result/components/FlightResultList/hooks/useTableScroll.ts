import { useState, useCallback } from 'react'

export function useTableScroll(tableRef: React.RefObject<HTMLTableElement>) {
  const [scrollLeft, setScrollLeft] = useState<number>(0)

  // Function to get horizontal scroll offset
  const getHorizontalScrollOffset = useCallback((): number => {
    if (tableRef.current) {
      const scrollContainer = tableRef.current.firstElementChild
      if (scrollContainer) {
        return scrollContainer.scrollLeft || 0
      }
    }
    return 0
  }, [tableRef])

  // Function to update scroll offset
  const updateScrollOffset = useCallback(() => {
    const scrollOffset = getHorizontalScrollOffset()
    setScrollLeft(scrollOffset)
  }, [getHorizontalScrollOffset])

  return {
    scrollLeft,
    setScrollLeft,
    getHorizontalScrollOffset,
    updateScrollOffset
  }
}
