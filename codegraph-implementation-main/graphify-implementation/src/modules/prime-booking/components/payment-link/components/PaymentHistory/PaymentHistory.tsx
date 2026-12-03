'use client'

import React, { useCallback, useState } from 'react'
import type { PaymentHistoryProps, PaymentStatusItem } from '../../types'
import type { ResendPaymentLinkInput } from '../../types'
import { usePaymentHistory } from '../../hooks/usePaymentHistory'
import { getPaymentStatus } from '../../services/paymentLink.service'
import { usePaymentActions } from '../../hooks/usePaymentActions'
import { usePaymentStore } from '../../stores/paymentStore'
import { useSearchPanelData } from '@/common/hooks/use-search-panel-data'
import { PaymentHistoryRow } from '../PaymentHistoryRow'
import { PayeeDetails } from '@/common/components/PayeeDetails'
import type { PayeeFormData } from '@/common/components/PayeeDetails/types'
import { manageOrderRetrieveClient } from '@/shared/services/manage-order'
import { useGlobalStore } from '@/common/store/globalStore'
import { useGlobalStore as useNewGlobalStore } from '@/common/store/store/globalStore'
import { PAYMENT_AGENT_DETAILS } from '@/shared/services/payment/paymentFlowService'
import * as styles from './PaymentHistory.css'
import { formatTimestamp, getNonErrorPayment, truncateText, buildResendPaymentInput, buildCreatePaymentInput } from '../../utils/paymentUtils'
import { usePayeeOfficeId } from '@/common/components/PayeeDetails/hooks/use-payee-office-id'
import { Icon } from '@nevioservicecenter/design-system'
import { themeVars } from '@nevioservicecenter/design-system/theme'
import { Copy } from 'lucide-react'
import { isPositivePaymentStatus } from '../../../order-confirmation/constants/confirmorder.constants'

const TABLE_HEADERS = [
  {key:"expandArrow",label:" ",hasDivider:false},
  { key: 'paymentId', label: 'Payment ID', hasDivider: true },
  { key: 'agentId', label: 'Agent ID', hasDivider: true },
  { key: 'customer', label: 'Customer', hasDivider: true },
  { key: 'email', label: 'Customer email', hasDivider: true },
  { key: 'amount', label: 'Amount', hasDivider: true },
  { key: 'status', label: 'Current Status', hasDivider: true },
] as const

export function PaymentHistory({ orderId, orderCreatedAt, paymentStatus, passengerTabs, isPostOrder }: PaymentHistoryProps) {
  const { isLoading, error, paymentStatuses, refetch } = usePaymentHistory(orderId, orderCreatedAt)
  const { createPayment, resendPayment, isResending, resendingId } = usePaymentActions(orderId, orderCreatedAt)
  const { expandedRows, toggleRowExpanded } = usePaymentStore()
  const { setRetrieveOrderDetails } = useGlobalStore()
  const { setRetrieveOrderDetails: setNewStoreRetrieveOrderDetails } = useNewGlobalStore()
  const sessionOfficeId = usePayeeOfficeId()
  useSearchPanelData()

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<PaymentStatusItem | null>(null)
  const [copySuccess, setCopySuccess] = useState(false)
  // Covers the entire refetch -> resend -> create -> refresh sequence
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleResend = useCallback(async () => {
    if (!orderCreatedAt) return
    try {
      const latestStatuses = await getPaymentStatus(orderId, orderCreatedAt)
      const activePayment = latestStatuses.find(p => p.status !== 'PAID' && p.status !== 'CANCELLED')
      if (!activePayment) return
      setSelectedPayment(activePayment)
      setIsModalOpen(true)
    } catch (err) {
      console.error('Failed to fetch payment status:', err)
    }
  }, [orderId, orderCreatedAt])

  // Handle Confirm & Send: always resend the existing payment link with updated details
  const handlePayeeConfirm = useCallback(async (payeeData: PayeeFormData) => {
    if (!selectedPayment || !orderCreatedAt || isSubmitting) return
    setIsSubmitting(true)

    try {
      const resendData = buildResendPaymentInput(payeeData, { ...selectedPayment, agentDetails: selectedPayment.agentDetails || PAYMENT_AGENT_DETAILS }, orderCreatedAt)
      await resendPayment(resendData)

      const refreshedOrder = await manageOrderRetrieveClient(orderId, payeeData.lastName)
      setRetrieveOrderDetails(refreshedOrder)
      setNewStoreRetrieveOrderDetails(refreshedOrder)
    } finally {
      setIsSubmitting(false)
      setIsModalOpen(false)
      setSelectedPayment(null)
    }
  }, [selectedPayment, orderCreatedAt, orderId, isSubmitting, resendPayment, setRetrieveOrderDetails, setNewStoreRetrieveOrderDetails])

  const validPayment = getNonErrorPayment(paymentStatuses)?.at(0);
  const validPaymentLink = validPayment?.paymentLink;
  const hasPositiveOrderPaymentStatus = isPositivePaymentStatus(paymentStatus);
  const isExpired = validPayment ? Date.now() > validPayment.expires : false;

  // Copy payment link to clipboard
  const handleCopyLink = useCallback(async () => {
    if (!validPaymentLink) return
    
    try {
      await navigator.clipboard.writeText(validPaymentLink)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }, [validPaymentLink])


  // Close modal
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false)
    setSelectedPayment(null)
  }, [])

  return (
    <div className={styles.container}>
      {!isModalOpen?<>
      {/* Section Header */}      
      <div className={styles.header}>
        <h3 className={styles.title}>Payment History</h3>
        {!hasPositiveOrderPaymentStatus && !isLoading && validPayment &&
          <div className={isExpired ? styles.paymentExpiryTimeExpired : styles.paymentExpiryTime}>
            {isExpired ? 'Expired on' : 'Payment Link Expires on'} {formatTimestamp(validPayment?.expires??0)}
          </div>}
      </div>
      {!hasPositiveOrderPaymentStatus && !isLoading && validPaymentLink &&
        <div className={styles.paymentLinkContainer}>
          <div className={styles.paymentLinkWrapper}>
            <div className={styles.paymentLink}>
              {truncateText(validPaymentLink, 90)}
            </div>
            <button
              className={styles.copyButton}
              onClick={handleCopyLink}
              title={copySuccess ? 'Copied!' : 'Copy payment link'}
              aria-label="Copy payment link"
            >
              <Copy size={14} />
            </button>
            {copySuccess && (
              <span className={styles.copySuccessText}>Copied!</span>
            )}
          </div>
          {!hasPositiveOrderPaymentStatus && (
            <div className={styles.resendContainer}>
              <button className={styles.resendContainer} onClick={handleResend}>
                <Icon variant={"resend"} size={"small"} color={`${themeVars.color.primary1}`}/>
                <div>Resend Payment Link</div>
              </button>
            </div>
          )}
        </div>
      }
      
      {/* Table Header */}
      <div className={styles.tableHeader}>
        {TABLE_HEADERS.map((header) => (
          <div 
            key={header.key}
            className={header.hasDivider ? styles.headerCellWithDivider : styles.headerCell}
          >
            {header.label}
          </div>
        ))}
      </div>

      {/* Table Body */}
      <div className={styles.tableBody}>
        {isLoading && (
          <div className={styles.loadingContainer}>
            Loading payment history...
          </div>
        )}

        {!isLoading && !error && paymentStatuses.length === 0 && (
          <div className={styles.emptyContainer}>
            No payment history found for this order.
          </div>
        )}

        {!isLoading && !error && paymentStatuses.map((payment) => (
          <PaymentHistoryRow
            key={payment.id}
            payment={payment}
            isExpanded={!!expandedRows[payment.id]}
            onToggle={() => toggleRowExpanded(payment.id)}
            onResend={handleResend}
            isResending={isResending && resendingId === payment.id}
          />
        ))}
      </div>
        </>:
      <PayeeDetails
        isOpen={isModalOpen}
        orderId={selectedPayment?.orderId || ''}
        totalPayable="0.00" // No amount needed for resend
        currency="EUR"
        loading={isResending || isSubmitting}
        showCancelButton={true} // Show cancel button in resend scenario
        passengerTabs={passengerTabs} // Pass through optional passenger tabs
        isPostOrder={isPostOrder} // Pass through post-order flag
        initialFormData={selectedPayment ? {
          firstName: selectedPayment.customerContactDetails.firstName || '',
          lastName: selectedPayment.customerContactDetails.lastName || '',
          email: selectedPayment.customerContactDetails.email || '',
          language: selectedPayment.locale || 'en',
          country: selectedPayment.country || 'IN',
          officeId: selectedPayment.documentIssuanceOfficeId || sessionOfficeId,
          remarks: selectedPayment.comment || 'Resending payment link with updated details'
        } : undefined}
        onConfirm={handlePayeeConfirm}
        onClose={handleCloseModal}
      />
      }
    </div>
  )
}
