import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import { Card } from '@nevioservicecenter/design-system'
import * as styles from './Modal.css'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  title?: string
  width?: string
  height?: string
  maxWidth?: string
  maxHeight?: string
  showCloseButton?: boolean
  closeOnBackdropClick?: boolean
  closeOnEscKey?: boolean
}

export function Modal({
  isOpen,
  onClose,
  children,
  title,
  width = 'auto',
  height = 'auto',
  maxWidth = '90vw',
  maxHeight = '90vh',
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscKey = true
}: ModalProps) {
  // Handle escape key
  useEffect(() => {
    if (!isOpen || !closeOnEscKey) return

    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscKey)
    return () => document.removeEventListener('keydown', handleEscKey)
  }, [isOpen, closeOnEscKey, onClose])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (closeOnBackdropClick && event.target === event.currentTarget) {
      onClose()
    }
  }

  const modalContentStyle = {
    width,
    height,
    maxWidth,
    maxHeight
  }

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div 
        className={styles.modalContentWrapper}
        style={modalContentStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <Card
          variant="default"
          size="medium"
          header={
            (title || showCloseButton) ? (
              <div className={styles.header}>
                {title && <h2 className={styles.title}>{title}</h2>}
                {showCloseButton && (
                  <button 
                    className={styles.closeButton}
                    onClick={onClose}
                    aria-label="Close modal"
                    type="button"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            ) : undefined
          }
        >
          <div className={styles.body}>
            {children}
          </div>
        </Card>
      </div>
    </div>
  )
}