import { useRef, useState, useEffect } from 'react'

interface UseTableWidthOptions {
  hasOpenRightPanel?: boolean
  expandedFareCard?: any
  cartItemBeingChanged?: number | null
  isCartOpen?: boolean
  flightsLength?: number
}

export function useTableWidth({
  hasOpenRightPanel = false,
  expandedFareCard = null,
  cartItemBeingChanged = null,
  isCartOpen = false,
  flightsLength = 0
}: UseTableWidthOptions = {}) {
  const tableRef = useRef<HTMLTableElement>(null)
  const [tableWidth, setTableWidth] = useState<number>(0)

  useEffect(() => {
    const measureTableWidth = () => {
      if (tableRef.current && tableRef.current.parentElement) {
        // Use requestAnimationFrame to ensure DOM is fully updated
        requestAnimationFrame(() => {
          if (tableRef.current && tableRef.current.parentElement) {
            const parentRect = tableRef.current.parentElement.getBoundingClientRect()
            const width = parentRect.width

            // Debug logging for fare card expansion scenarios
            if (expandedFareCard && cartItemBeingChanged !== null) {
              console.log('🔍 Measuring parent element width:', width, 'for cart edit:', cartItemBeingChanged !== null)
            }

            // Only update if width is valid (> 0) to avoid setting 0 width
            if (width > 0) {
              setTableWidth(width)
            } else if (expandedFareCard) {
              // Fallback: try table width when parent width is not available
              const tableRect = tableRef.current.getBoundingClientRect()
              const tableWidth = tableRect.width
              if (tableWidth && tableWidth > 0) {
                console.log('📏 Using table width as fallback:', tableWidth)
                setTableWidth(tableWidth)
              }
            }
          }
        })
      }
    }

    // Enhanced timing based on cart edit scenarios and fare card state
    const isCartEdit = cartItemBeingChanged !== null
    const isFareCardExpanded = expandedFareCard !== null

    // More aggressive timing when fare card is expanded or during cart edit
    const baseTiming = (isCartEdit || isFareCardExpanded) 
      ? [0, 10, 50, 100, 150, 250, 400, 600, 1000]
      : [10, 50, 200, 500]

    const timers = baseTiming.map(delay => setTimeout(() => {
      measureTableWidth()
      // Also try requestAnimationFrame for next paint cycle when fare card is expanded
      if (isFareCardExpanded) {
        requestAnimationFrame(measureTableWidth)
      }
    }, delay))

    // Set up ResizeObserver to track width changes
    const resizeObserver = new ResizeObserver(() => {
      measureTableWidth()
    })

    // Set up IntersectionObserver to detect when table becomes visible
    const intersectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Table is now visible, measure width
          setTimeout(measureTableWidth, 10)
          // Additional measurement for cart edit scenarios
          if (isCartEdit) {
            setTimeout(measureTableWidth, 100)
            setTimeout(measureTableWidth, 300)
          }
        }
      })
    }, { threshold: 0.1 })

    if (tableRef.current) {
      resizeObserver.observe(tableRef.current)
      intersectionObserver.observe(tableRef.current)
    }

    // Force immediate measurement
    measureTableWidth()
    
    // Fallback: window resize listener
    window.addEventListener('resize', measureTableWidth)

    return () => {
      timers.forEach(timer => clearTimeout(timer))
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('resize', measureTableWidth)
    }
  }, [flightsLength, hasOpenRightPanel, expandedFareCard, cartItemBeingChanged, isCartOpen])

  return { tableRef, tableWidth }
}
