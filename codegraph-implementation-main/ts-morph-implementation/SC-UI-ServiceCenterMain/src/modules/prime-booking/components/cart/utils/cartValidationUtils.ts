import { BookingStep } from '@/common/store/store/globalStore';
import { isManageOrderFlowFromState } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow';

export function canProceed(
  activeStep: BookingStep,
  isProcessing: boolean,
  isPaymentFormValid: boolean,
  isPaymentDetailsConfirmed: boolean,
  isPassengerApiComplete: boolean,
  passengers: any[],
  hasServices?: boolean,
  hasSeats?: boolean
): boolean {
  if (isProcessing) return false;
  
  // For ManageOrder step, enable button if services or seats are added
  if (isManageOrderFlowFromState(activeStep)) {
    return hasServices || hasSeats || false;
  }
  
  // For other steps, check standard conditions
  if (!isPassengerApiComplete || activeStep === BookingStep.Flights || passengers.length === 0) return false;
  
  if (activeStep === BookingStep.Payment) {
    return isPaymentFormValid && isPaymentDetailsConfirmed;
  }
  
  return true;
}

export function getButtonText(
  activeStep: BookingStep,
  getHomeLabel: (key: string, fallback: string) => string
): string {
  if (activeStep === BookingStep.Payment) {
    return getHomeLabel('pay_now', 'Pay Now');
  }
  return getHomeLabel('proceed_to_pay', 'Proceed to Pay');
}
