/**
 * Payment Link Store
 * Zustand store for managing payment link state
 * Uses Record<string, boolean> instead of Set for Immer compatibility
 */
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { PaymentStatusItem, PaymentStoreState, PayeeFormData } from '../types'
import { INITIAL_PAYEE_FORM_DATA } from '@/common/components/PayeeDetails/types'
import type { SearchDetails } from '@/shared/services/searchPanel'

const initialState = {
  paymentStatuses: [] as PaymentStatusItem[],
  isLoading: false,
  error: null as string | null,
  expandedRows: {} as Record<string, boolean>,
  // Payee Details State
  payeeFormData: { ...INITIAL_PAYEE_FORM_DATA } as PayeeFormData,
  selectedPassengerId: '',
  orderId: '',
  isPayeeDetailsOpen: false,
  searchPanelData: null as SearchDetails | null
}

export const usePaymentStore = create<PaymentStoreState>()(
  immer((set) => ({
    ...initialState,

    setPaymentStatuses: (statuses: PaymentStatusItem[]) =>
      set((state) => {
        state.paymentStatuses = statuses
      }),

    setLoading: (loading: boolean) =>
      set((state) => {
        state.isLoading = loading
      }),

    setError: (error: string | null) =>
      set((state) => {
        state.error = error
      }),

    toggleRowExpanded: (paymentId: string) =>
      set((state) => {
        if (state.expandedRows[paymentId]) {
          delete state.expandedRows[paymentId]
        } else {
          state.expandedRows[paymentId] = true
        }
      }),

    clearExpandedRows: () =>
      set((state) => {
        state.expandedRows = {}
      }),

    reset: () =>
      set(() => ({
        ...initialState,
        expandedRows: {},
        payeeFormData: { ...INITIAL_PAYEE_FORM_DATA }
      })),

    // Payee Details Actions
    setPayeeFormData: (data: PayeeFormData) =>
      set((state) => {
        state.payeeFormData = data
      }),

    updatePayeeFormField: (field: keyof PayeeFormData, value: string) =>
      set((state) => {
        state.payeeFormData[field] = value
      }),

    setSelectedPassengerId: (id: string) =>
      set((state) => {
        state.selectedPassengerId = id
      }),

    setOrderId: (id: string) =>
      set((state) => {
        state.orderId = id
      }),

    setPayeeDetailsOpen: (isOpen: boolean) =>
      set((state) => {
        state.isPayeeDetailsOpen = isOpen
      }),

    resetPayeeDetails: () =>
      set((state) => {
        state.payeeFormData = { ...INITIAL_PAYEE_FORM_DATA }
        state.selectedPassengerId = ''
        state.orderId = ''
        state.isPayeeDetailsOpen = false
      }),

    setSearchPanelData: (data: SearchDetails) =>
      set((state) => {
        state.searchPanelData = data
      })
  }))
)
