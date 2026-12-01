'use client'

import { useGlobalStore } from '@/common/store/store/globalStore'

import { useRefundStore } from '../store/RefundStore'
import type { RefundResponseData } from '../types/refundResult.type'
import RefundedDataTable from './RefundedDataTable'
import * as styles from './RefundedDataTable.css'
import RefundResultTable from './RefundResultTable'

interface RefundPanelContentProps {
  cancellationType?: string
  paymentStatus?: string | null
}

export default function RefundPanelContent({
  cancellationType,
  paymentStatus,
}: RefundPanelContentProps) {
  const isRefundCompleted = useRefundStore((state) => state.isRefundCompleted)
  const refundResponse = useRefundStore((state) => state.refundResponse)
  const retrieveOrderDetails = useGlobalStore((state) => state.retrieveOrderDetails)
  const orderResponse = retrieveOrderDetails?.response ?? retrieveOrderDetails
  const normalizedPaymentStatus = orderResponse?.paymentStatus?.toLowerCase()
    ?? paymentStatus?.toLowerCase()
  const isPaymentPending = normalizedPaymentStatus === 'pending'
  const isRetrievedOrderRefunded = normalizedPaymentStatus === 'refunded'
  const retrievedRefundData = isRetrievedOrderRefunded
    ? orderResponse?.refundAmount as RefundResponseData | undefined
    : undefined
  const hasRetrievedRefundData = Boolean(retrievedRefundData?.travelers?.length)
  const resultData = isRefundCompleted && refundResponse
    ? refundResponse
    : hasRetrievedRefundData
      ? retrievedRefundData
      : undefined

  if (isPaymentPending) {
    return (
      <section className={styles.Emptycontainer}>
        <p className={styles.emptyState}>Payment is pending for this order</p>
      </section>
    )
  }

  return resultData ? (
    <RefundResultTable refundData={resultData} />
  ) : (
    <RefundedDataTable cancellationType={cancellationType} />
  )
}