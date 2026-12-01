"use client"

import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from "@/common/lib/utils"
import { CollapsibleCardProps } from '@/common/components/collapsible-card/CollapsibleCard.types'
import * as styles from './collabsiblecard.css'
import { FaCheckCircle } from 'react-icons/fa'

interface RefundCollapsibleCardProps extends CollapsibleCardProps {
  title: ReactNode
  children: ReactNode
  headerContent?: ReactNode
  collapsedContent?: ReactNode
  loadingComponent?: ReactNode
}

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
}: RefundCollapsibleCardProps) {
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
        className={cn(
          styles.headerContainer,
          isPassengerDetails && styles.headerContainerPassengerDetails,
        )}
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
          {!isPassengerDetails && (
            <ChevronDown
              size={20}
              className={cn(
                styles.chevronIcon,
                isOpen && styles.chevronOpen,
                disabled && styles.chevronDisabled
              )}
            />
          )}
          <div className={cn(
            styles.titleText,
            disabled && styles.titleTextDisabled
          )}>{title}</div>
          {!isOpen && collapsedContent && (
            <span className={styles.collapsedContent}>
              {collapsedContent}
            </span>
          )}
        </button>
        {headerContent && (
          <div className={cn(
            styles.headerContent,
            isPassengerDetails && styles.headerContentPassengerDetails,
          )}>
            {headerContent}
          </div>
        )}
        {isCompleted && !isOpen &&
          <FaCheckCircle className="w-5 h-5" style={{ color: '#3A662E' }} />
        }
      </div>

      {isOpen && !disabled && (
        <div className={styles.contentSection}>
          {isLoading && loadingComponent ? loadingComponent : children}
        </div>
      )}
    </div>
  )
}
