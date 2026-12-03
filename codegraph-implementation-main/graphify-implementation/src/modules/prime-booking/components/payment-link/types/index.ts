/**
 * Payment Link Module - Type Definitions
 * @module payment-link/types
 *
 * This module re-exports shared service types and defines module-specific UI types.
 * Shared service types are the single source of truth for API models.
 */

import type {
  PayeeFormData,
  PayeeDetailsState,
  PayeeDetailsActions,
  PassengerTabItem,
} from "@/common/components/PayeeDetails/types";

// ============================================================================
// RE-EXPORTS FROM SHARED SERVICE (Single Source of Truth)
// ============================================================================

/**
 * Import shared payment link service types for local use
 * These types are defined in @/shared/services/payment-link/api.models.ts
 */
import type {
  PaymentStatus,
  CustomerContactDetails,
  AgentDetails,
  EventHistoryItem,
  PaymentStatusItem,
  CreatePaymentLinkInput,
  CreatePaymentLinkResponse,
  GetPaymentStatusResponse,
  ResendPaymentLinkInput,
  ResendPaymentLinkResponse,
} from "@/shared/services/payment-link";
import type { PaymentInfo } from "@/shared/services/payment-link/api.models";
import type { SearchDetails } from "@/shared/services/searchPanel";

/**
 * Re-export all shared payment link service types
 */
export type {
  PaymentStatus,
  CustomerContactDetails,
  AgentDetails,
  EventHistoryItem,
  PaymentStatusItem,
  CreatePaymentLinkInput,
  CreatePaymentLinkResponse,
  GetPaymentStatusResponse,
  ResendPaymentLinkInput,
  ResendPaymentLinkResponse,
} from "@/shared/services/payment-link";

// Re-export PaymentInfo from api.models
export type { PaymentInfo } from "@/shared/services/payment-link/api.models";

// Re-export PayeeFormData and PassengerTabItem for convenience
export type { PayeeFormData, PassengerTabItem } from "@/common/components/PayeeDetails/types";

// ============================================================================
// MODULE-SPECIFIC UI TYPES (NOT in shared service)
// ============================================================================

// Payment History Table Row Props
export interface PaymentHistoryRowProps {
  payment: PaymentStatusItem;
  isExpanded: boolean;
  onToggle: () => void;
  onResend: () => void;
  isResending?: boolean;
}

// Payment History Table Props
export interface PaymentHistoryProps {
  orderId: string;
  orderCreatedAt?: number; // Epoch timestamp in seconds
  onCreatePaymentLink?: () => void;
  paymentStatus?: string; // Overall payment status from order
  passengerTabs?: PassengerTabItem[]; // Optional passenger tabs to pass to PayeeDetails
  isPostOrder?: boolean; // Whether component is rendered in post-order context
}

// Payment Status Badge Props
export interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  showLabel?: boolean;
}

// Event Timeline Props
export interface EventTimelineProps {
  events: EventHistoryItem[];
  paymentInfo: PaymentInfo[];
}

// Payment Store State
export interface PaymentStoreState {
  // Data
  paymentStatuses: PaymentStatusItem[];
  isLoading: boolean;
  error: string | null;

  // Expanded rows tracking (using Record instead of Set for Immer compatibility)
  expandedRows: Record<string, boolean>;

  // Payee Details State
  payeeFormData: PayeeFormData;
  selectedPassengerId: string;
  orderId: string;
  isPayeeDetailsOpen: boolean;
  searchPanelData: SearchDetails | null;

  // Actions
  setPaymentStatuses: (statuses: PaymentStatusItem[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  toggleRowExpanded: (paymentId: string) => void;
  clearExpandedRows: () => void;
  reset: () => void;

  // Payee Details Actions
  setPayeeFormData: (data: PayeeFormData) => void;
  updatePayeeFormField: (field: keyof PayeeFormData, value: string) => void;
  setSelectedPassengerId: (id: string) => void;
  setOrderId: (id: string) => void;
  setPayeeDetailsOpen: (isOpen: boolean) => void;
  resetPayeeDetails: () => void;
  setSearchPanelData: (data: SearchDetails) => void;
}

// API Request/Response types for route handlers
export interface PaymentStatusRequest {
  orderId: string;
}

export interface CreatePaymentRequest {
  input: CreatePaymentLinkInput;
}

export interface ResendPaymentRequest {
  input: ResendPaymentLinkInput;
}

// Resend Payment Modal Props
export interface ResendPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResend: (data: ResendPaymentLinkInput) => void;
  payment: PaymentStatusItem | null;
  isResending?: boolean;
}
