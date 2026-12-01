import React from 'react'
import * as styles from './Tooltipline.css'

interface TooltipLineProps {
  height: string
  showTopDot?: boolean
  showBottomDot?: boolean
  isLastSegment?: boolean
}

export function TooltipLine({ height, showTopDot = true, showBottomDot = true, isLastSegment = false }: TooltipLineProps) {
  return (
    <div className={styles.tooltipLineContainer}>
      {/* Top dot */}
      {showTopDot && <div className={styles.topDot}></div>}
      
      {/* Connecting line */}
      <div className={styles.connectingLine} style={{ height }}></div>
      
      {/* Bottom dot - for last segment, position at bottom */}
      {showBottomDot && (
        <div className={isLastSegment ? styles.lastBottomDot : styles.bottomDot}></div>
      )}
    </div>
  )
}