// Flight UI helper utility functions
// Functions for UI rendering, tooltip positioning, and display helpers

import React from 'react'

/**
 * Render flight stop dots for connections
 */
export const renderStopDots = (stops: number = 0) => {
  // Debug logging
  
  if (stops === 0 || stops === '0' || !stops) {
    // For non-stop flights, show a simple line
    console.log('Rendering non-stop line')
    return (
      <div style={{
        width: '100%',
        height: '2px',
        backgroundColor: '#3b82f6', // blue color
        position: 'relative'
      }} />
    )
  }
  
  // For flights with stops, show dots on the line
  const numStops = typeof stops === 'string' ? parseInt(stops) : stops
  const dotSpacing = 100 / (numStops + 1) // Distribute dots evenly
  
  console.log('Rendering', numStops, 'dots')
  return (
    <div style={{
      width: '100%',
      height: '2px',
      backgroundColor: '#3b82f6', // blue color
      position: 'relative'
    }}>
      {Array.from({ length: numStops }, (_, index) => (
        <div 
          key={index} 
          style={{
            position: 'absolute',
            left: `${dotSpacing * (index + 1)}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '6px',
            height: '6px',
            backgroundColor: '#3b82f6', // blue color
            borderRadius: '50%',
            // border: '1px solid white'
          }}
        />
      ))}
    </div>
  )
}

/**
 * Calculate tooltip position to avoid viewport edges
 */
export const calculateTooltipPosition = (rect: DOMRect, tooltipWidth = 400, tooltipHeight = 300) => {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const scrollY = window.scrollY
  const scrollX = window.scrollX
  
  let x = rect.right + 10 // Default: to the right of the icon
  let y = rect.top + scrollY // Default: aligned with icon top
  
  // Check if tooltip would go off the right edge of viewport
  if (x + tooltipWidth > viewportWidth + scrollX) {
    // Position to the left of the icon instead
    x = rect.left - tooltipWidth - 10
  }
  
  // Check if tooltip would go off the left edge
  if (x < scrollX) {
    // Position centered above the icon
    x = rect.left + (rect.width / 2) - (tooltipWidth / 2)
    y = rect.top - tooltipHeight - 10 + scrollY
  }
  
  // Check if tooltip would go off the top
  if (y - scrollY < 0) {
    // Position below the icon
    y = rect.bottom + 10 + scrollY
  }
  
  // Check if tooltip would go off the bottom
  if (y - scrollY + tooltipHeight > viewportHeight) {
    // Position above the icon
    y = rect.top - tooltipHeight - 10 + scrollY
  }
  
  // Ensure tooltip stays within viewport bounds
  x = Math.max(scrollX + 10, Math.min(x, viewportWidth + scrollX - tooltipWidth - 10))
  y = Math.max(scrollY + 10, Math.min(y, viewportHeight + scrollY - tooltipHeight - 10))
  
  return { x, y }
}

/**
 * Get flight details tooltip content for flight segments
 */
export const getFlightDetailsTooltipContent = (flightSegments: any[], formatTravelTime: (hours: number) => string) => {
  return (
    <div>
      {/* Flight Segments */}
      {flightSegments && flightSegments.length > 0 ? (
        <div style={{ position: 'relative' }}>
          {flightSegments.map((segment: any, index: number) => {
            const isLastSegment = index === flightSegments.length - 1;
            const hasLayover = !isLastSegment;
            
            return (
              <div key={index} style={{ position: 'relative', marginBottom: hasLayover ? '16px' : '0' }}>
                {/* Departure */}
                <div style={{ display: 'flex', alignItems: 'center', position: 'relative', marginBottom: '8px' }}>
                  <span style={{ 
                    fontSize: '10px', 
                    color: '#1f2937', 
                    fontWeight: 'bold',
                    minWidth: '45px'
                  }}>
                    {segment.departureTime || '11:20'}
                  </span>
                  <div style={{ 
                    width: '6px', 
                    height: '6px', 
                    backgroundColor: '#000000', 
                    borderRadius: '50%',
                    marginLeft: '8px',
                    marginRight: '8px'
                  }} />
                  <span style={{ 
                    fontSize: '10px', 
                    color: '#374151', 
                    fontWeight: '500' 
                  }}>
                    {segment.departureAirport || 'LHR'}
                  </span>
                </div>
                
                {/* Flight line and duration */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  marginLeft: '45px',
                  marginBottom: '8px'
                }}>
                  <div style={{ 
                    width: '12px', 
                    height: '1px', 
                    backgroundColor: '#d1d5db',
                    marginRight: '8px'
                  }} />
                  <span style={{ 
                    fontSize: '8px', 
                    color: '#6b7280',
                    marginRight: '8px'
                  }}>
                    {segment.duration || '2h 15m'}
                  </span>
                  <span style={{ 
                    fontSize: '8px', 
                    color: '#6b7280' 
                  }}>
                    {segment.flightNumber || 'BA123'}
                  </span>
                </div>
                
                {/* Arrival */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: hasLayover ? '8px' : '0' }}>
                  <span style={{ 
                    fontSize: '10px', 
                    color: '#1f2937', 
                    fontWeight: 'bold',
                    minWidth: '45px'
                  }}>
                    {segment.arrivalTime || '13:35'}
                  </span>
                  <div style={{ 
                    width: '6px', 
                    height: '6px', 
                    backgroundColor: '#000000', 
                    borderRadius: '50%',
                    marginLeft: '8px',
                    marginRight: '8px'
                  }} />
                  <span style={{ 
                    fontSize: '10px', 
                    color: '#374151', 
                    fontWeight: '500' 
                  }}>
                    {segment.arrivalAirport || 'JFK'}
                  </span>
                </div>
                
                {/* Layover info */}
                {hasLayover && (
                  <div style={{ 
                    marginLeft: '45px',
                    fontSize: '8px',
                    color: '#ef4444',
                    fontWeight: '500'
                  }}>
                    {segment.layoverDuration || '1h 30m'} layover
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div>No flight details available</div>
      )}
    </div>
  );
}

/**
 * Get general tooltip content for fare information
 */
export const getTooltipContent = (
  priceRange: any, 
  cabinClass: string, 
  currencyCode: string, 
  createFareTooltipContent: (priceRange: any, cabinClass: string, currencyCode: string, locale: string) => any,
  locale: string
) => {
  if (priceRange && cabinClass) {
    const tooltipData = createFareTooltipContent(priceRange, cabinClass, currencyCode, locale);
    
    return (
      <div className="p-3">
        <h4 className="font-semibold mb-2">{tooltipData.title}</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>1 Adult</span>
            <span>{tooltipData.adultPrice}</span>
          </div>
          
          {tooltipData.childPrice && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>1 Child</span>
              <span>{tooltipData.childPrice}</span>
            </div>
          )}
          
          {tooltipData.infantPrice && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>1 Infant</span>
              <span>{tooltipData.infantPrice}</span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
}

/**
 * Get description for cabin type dynamically
 */
export const getDescription = (skuCabin: any, dataLists?: any) => {
  // Handle undefined or null skuCabin
  if (!skuCabin) {
    return 'Standard class fare';
  }
  
  const cabinType = dataLists?.skuDefinition?.[skuCabin.SKUCode]?.cabin || skuCabin.cabinClass;
  return `${skuCabin.SKUName || cabinType || 'Standard'} class fare`;
};