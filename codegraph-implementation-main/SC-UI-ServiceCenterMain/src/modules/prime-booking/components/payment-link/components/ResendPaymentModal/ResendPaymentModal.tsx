'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { X } from 'lucide-react'
import type { ResendPaymentModalProps } from '../../types'
import * as styles from './ResendPaymentModal.css'

export function ResendPaymentModal({
  isOpen,
  onClose,
  onResend,
  payment,
  isResending = false
}: ResendPaymentModalProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    comment: ''
  })

  // Initialize form data when modal opens
  useEffect(() => {
    if (isOpen && payment) {
      setFormData({
        firstName: payment.customerContactDetails.firstName || '',
        lastName: payment.customerContactDetails.lastName || '',
        email: payment.customerContactDetails.email || '',
        phoneNumber: payment.customerContactDetails.phoneNumber || '',
        comment: payment.comment || 'Resending payment link with updated details'
      })
    }
  }, [isOpen, payment])

  const handleInputChange = useCallback((field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }, [])

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    
    if (!payment) return
    
    const updatedData = {
      paymentLinkId: payment.id,
      orderId: payment.orderId,
      customerContactDetails: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email
      },
      agentDetails: {
        id: payment.agentDetails?.id || 'AGENT001',
        name: payment.agentDetails?.name || 'Customer Support Agent'
      },
      comment: formData.comment,
      locale: payment.locale || 'en-GB',
      country: payment.country || 'GB',
      documentIssuanceOfficeId: payment.documentIssuanceOfficeId || 'HELAY08AA'
    }
    
    onResend(updatedData)
  }, [formData, payment, onResend])

  const handleCancel = useCallback(() => {
    onClose()
  }, [onClose])

  // Don't render if modal is not open
  if (!isOpen || !payment) {
    return null
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className={styles.header}>
          <h3 className={styles.title}>Edit Customer Details</h3>
          <button
            className={styles.closeButton}
            onClick={onClose}
            type="button"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGrid}>
            {/* First Name */}
            <div className={styles.formGroup}>
              <label htmlFor="firstName" className={styles.label}>
                First Name *
              </label>
              <input
                id="firstName"
                type="text"
                className={styles.input}
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                required
              />
            </div>

            {/* Last Name */}
            <div className={styles.formGroup}>
              <label htmlFor="lastName" className={styles.label}>
                Last Name *
              </label>
              <input
                id="lastName"
                type="text"
                className={styles.input}
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              className={styles.input}
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              required
            />
          </div>

          {/* Phone Number */}
          <div className={styles.formGroup}>
            <label htmlFor="phoneNumber" className={styles.label}>
              Phone Number
            </label>
            <input
              id="phoneNumber"
              type="tel"
              className={styles.input}
              value={formData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              placeholder="Optional"
            />
          </div>

          {/* Comment */}
          <div className={styles.formGroup}>
            <label htmlFor="comment" className={styles.label}>
              Comment
            </label>
            <textarea
              id="comment"
              className={styles.textarea}
              rows={3}
              value={formData.comment}
              onChange={(e) => handleInputChange('comment', e.target.value)}
              placeholder="Optional comment for the resend action"
            />
          </div>

          {/* Modal Footer */}
          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleCancel}
              disabled={isResending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={isResending}
            >
              {isResending ? 'Sending...' : 'Resend Payment Link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}