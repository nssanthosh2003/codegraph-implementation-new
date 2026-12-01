import { create } from 'zustand'
import type { CancellationRefundResponse } from '@/shared/services/refund/api.models'
import type { EligiblitiesResponse } from '@/shared/services/refundEligibilites/api.models'

type RefundStoreState = {
  eligibilitiesData: EligiblitiesResponse | null
  refundResponse: CancellationRefundResponse | null
  isRefundCompleted: boolean
  system: string | null
  orderId: string | null
  setEligibilitiesData: (data: EligiblitiesResponse, system?: string) => void
  setRefundResponse: (data: CancellationRefundResponse) => void
  resetForOrder: (orderId: string) => void
  clearEligibilitiesData: () => void
}

export const useRefundStore = create<RefundStoreState>((set) => ({
  eligibilitiesData: null,
  refundResponse: null,
  isRefundCompleted: false,
  system: null,
  orderId: null,
  setEligibilitiesData: (data, system) => set({ eligibilitiesData: data, system: system ?? null }),
  setRefundResponse: (data) => set({
    refundResponse: data,
    isRefundCompleted: data.travelers?.some((traveler) =>
      traveler.travelDocuments.some(
        (document) => document.status.toLowerCase() === 'refunded'
      )
    ) ?? false,
  }),
  // Drops refund state carried over from a previously retrieved order; no-op for the same order.
  resetForOrder: (orderId) =>
    set((state) =>
      state.orderId === orderId
        ? state
        : {
            orderId,
            eligibilitiesData: null,
            refundResponse: null,
            isRefundCompleted: false,
            system: null,
          }
    ),
  clearEligibilitiesData: () => set({
    eligibilitiesData: null,
    refundResponse: null,
    isRefundCompleted: false,
    system: null,
    orderId: null,
  }),
}))
