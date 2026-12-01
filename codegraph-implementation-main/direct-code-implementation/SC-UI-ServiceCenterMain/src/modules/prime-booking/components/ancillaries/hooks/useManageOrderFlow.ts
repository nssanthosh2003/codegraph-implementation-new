import { useGlobalStore, BookingStep } from '@/common/store/store/globalStore';

export const useIsManageOrderFlow = (): boolean =>
  useGlobalStore((state) => state.activeStep === BookingStep.ManageOrder);

export const isManageOrderFlowFromState = (activeStep: string): boolean =>
  activeStep === BookingStep.ManageOrder;
