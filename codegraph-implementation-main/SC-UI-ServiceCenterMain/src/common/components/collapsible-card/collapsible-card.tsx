"use client"

import { ChevronDown } from 'lucide-react'
import { cn } from "@/common/lib/utils"
import { CollapsibleCardProps } from './CollapsibleCard.types'
import * as styles from './Collapsible-card.css'
import { FaCheckCircle } from 'react-icons/fa'

export default function CollapsibleCard({ 
  title, 
  isOpen, 
  onToggle, 
  children, 
  disabled = false, 
  isActive = false, 
  headerContent, 
  collapsedContent, 
  isLoading = false, 
  loadingComponent,
  isCompleted,
  isFlightsSection = false,
  isOrderConfirmation = false,
  isPassengerDetails = false
}: CollapsibleCardProps) {
  return (
    <div 
      className={cn(
        styles.cardContainer,
        isOpen ? styles.cardOpen : styles.cardClosed,
        disabled && styles.cardDisabled,
        isOrderConfirmation && styles.orderConfirmationCard
      )}
      style={isFlightsSection && isOpen ? { paddingTop: '15px' } : undefined}
    >
      <div 
        className={styles.headerContainer}
        // style={isPassengerDetails ? { height: '20px' } : undefined}
      >
        <button
          onClick={disabled ? undefined : onToggle}
          disabled={disabled}
          className={cn(
            styles.headerButton,
            disabled && styles.headerButtonDisabled
          )}
        >
          {/* <span
            // size={20}
            className={cn(
              styles.chevronIcon,
              isOpen && styles.chevronOpen,
              disabled && styles.circleDisabled
            )}
          /> */}
          <span className={cn(
            styles.titleText,
            disabled && styles.titleTextDisabled
          )}>{title}</span>
          {!isOpen && collapsedContent && (
            <span className={styles.collapsedContent}>
              {collapsedContent}
            </span>
          )}
        </button>
        {headerContent && (
          <div className={styles.headerContent}>
            {headerContent}
          </div>
        )}
        {isCompleted && !isOpen &&
          <FaCheckCircle className="w-5 h-5" style={{ color: '#3A662E' }} />
        }
      </div>

      {isOpen && (
        <div className={styles.contentSection}>
          {isLoading && loadingComponent ? loadingComponent : children}
        </div>
      )}
    </div>
  )
}
