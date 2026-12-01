/**
 * usePaymentActions Hook
 * Handles payment link creation and resend actions
 */
import { useState, useCallback } from 'react'
import { createPaymentLink, resendPaymentLink } from '../services/paymentLink.service'
import { usePaymentStore } from '../stores/paymentStore'
import { getPaymentStatus } from '../services/paymentLink.service'
import type { CreatePaymentLinkInput, ResendPaymentLinkInput } from '../types'

export function usePaymentActions(orderId: string, orderCreatedAt?: number) {
  const [isCreating, setIsCreating] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [resendingId, setResendingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  
  const { setPaymentStatuses } = usePaymentStore()

  // Refresh payment list after actions
  const refreshPaymentList = useCallback(async () => {
    if (!orderCreatedAt) return
    try {
      const statuses = await getPaymentStatus(orderId, orderCreatedAt)
      setPaymentStatuses(statuses)
    } catch (err) {
      console.error('Error refreshing payment list:', err)
    }
  }, [orderId, orderCreatedAt, setPaymentStatuses])

  // Create new payment link
  const createPayment = useCallback(async (input: CreatePaymentLinkInput) => {
    setIsCreating(true)
    setActionError(null)

    try {
      const result = await createPaymentLink(input)
      await refreshPaymentList()
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create payment link'
      setActionError(errorMessage)
      throw err
    } finally {
      setIsCreating(false)
    }
  }, [refreshPaymentList])

  // Resend payment link
  const resendPayment = useCallback(async (input: ResendPaymentLinkInput) => {
    setIsResending(true)
    setResendingId(input.paymentLinkId)
    setActionError(null)
    try {
      const result = await resendPaymentLink(input)
      await refreshPaymentList()
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resend payment link'
      setActionError(errorMessage)
      throw err
    } finally {
      setIsResending(false)
      setResendingId(null)
    }
  }, [refreshPaymentList])

  return {
    // Create payment link
    createPayment,
    isCreating,
    
    // Resend payment link
    resendPayment,
    isResending,
    resendingId,
    
    // Error state
    actionError,
    clearError: () => setActionError(null)
  }
}
