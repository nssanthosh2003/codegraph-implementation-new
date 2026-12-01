'use client'

import { useState, useEffect, useRef } from 'react'
import { useGlobalStore } from '@/common/store/store/globalStore'
import { RefundEligibilites } from '../services/refundEligibilites/refundEligibilitiesService'
import { RefundService } from '../services/refund/refundService'
import { useRefundStore } from '@/modules/prime-booking/components/order-confirmation/components/Refund/store/RefundStore'
import type { CancellationRefundResponse } from '../services/refund/api.models'
import type { EligiblitiesResponse, RetriveEligiblitiesResponse } from '../services/refundEligibilites/api.models'
type RefundFlowState = {
  loading: boolean
  error: string | null
  eligibilitiesData: EligiblitiesResponse | null
  refundResult: CancellationRefundResponse | null
}

export function useRefundFlow(targetAction: string = 'cancelAndRefund') {
  const [state, setState] = useState<RefundFlowState>({ 
    loading: false,
    error: null,
    eligibilitiesData: null,
    refundResult: null,
  })

  // Track a signature of the last-processed retrieveOrderDetails so we
  // re-run the eligibility flow on manual refreshes even when the orderId
  // is the same. Signature can include a manual `_refreshedAt` marker set
  // by callers (see ManageOrderConfirmation.handleRefresh).
  const lastProcessedSignature = useRef<string | null>(null)

  useEffect(() => {
    async function runRefundFlow(retrieveOrderDetails: any) {
      if (!retrieveOrderDetails) return

      const orderResponse = retrieveOrderDetails?.response ?? retrieveOrderDetails
      const orderId: string = orderResponse?.id
      const isEligible: boolean = orderResponse?.eligibilities?.cancelAndRefund?.isEligible

      if (!orderId) return

      // Clear refund state left over from a previously retrieved PNR
      useRefundStore.getState().resetForOrder(orderId)

      // Compute a lightweight signature for this retrieve response. We try
      // to include any `_refreshedAt` marker so manual refreshes force
      // re-processing even when the `orderId` is unchanged.
      let signature: string
      try {
        // Support refreshed marker either on the top-level retrieve object
        // (set by callers) or nested under `response`.
        const refreshedMarker = retrieveOrderDetails?._refreshedAt ?? orderResponse?._refreshedAt ?? null
        signature = JSON.stringify({ id: orderId, refreshed: refreshedMarker })
      } catch (e) {
        signature = String(orderId)
      }

      // Avoid re-processing an identical snapshot
      if (lastProcessedSignature.current === signature) return
      lastProcessedSignature.current = signature

      if (!isEligible) return

      const lastName: string =
        orderResponse?.passengers?.[0]?.identityDetails?.lastName ?? ''

      setState({ loading: true, error: null, eligibilitiesData: null, refundResult: null })

      try {
        const eligibilitiesResponse: RetriveEligiblitiesResponse = await RefundEligibilites.getRefundEligibilities(
          targetAction,
          orderId,
          lastName,
          true
        )
        const eligibilitiesData = eligibilitiesResponse.data ?? null
        if (eligibilitiesData) {
          useRefundStore.getState().setEligibilitiesData(eligibilitiesData, eligibilitiesResponse.system ?? undefined)
        }
        setState((prev) => ({ ...prev, eligibilitiesData }))

        // const refundProposalIds =
        //   eligibilitiesData.refundProposalReferences?.map((r) => r.refundProposalId) ?? []

        // const refundProposalIds = ["1H2ZZZ_AOXXDV2ATGD4XIK9D1VFGEY2Q3R4"]

        // if (refundProposalIds.length === 0) {
        //   setState((prev) => ({
        //     ...prev,
        //     loading: false,
        //     error: 'No refund proposal IDs returned from eligibilities API',
        //   }))
        //   return
        // }

        // const refundResult = await RefundService.cancellationAndRefund(orderId, lastName, refundProposalIds)
        // setState((prev) => ({ ...prev, loading: false, refundResult }))
      } catch (error) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'Refund flow failed',
        }))
      }
    }

    // Run immediately with current store value (already set before this component mounted)
    runRefundFlow(useGlobalStore.getState().retrieveOrderDetails)

    // Also subscribe for future updates
    const unsubscribe = useGlobalStore.subscribe(
      (store) => store.retrieveOrderDetails,
      (retrieveOrderDetails) => runRefundFlow(retrieveOrderDetails)
    )

    return () => unsubscribe()
  }, [targetAction])

  return state
}
