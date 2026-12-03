/**
 * usePaymentHistory Hook
 * Fetches and manages payment history data
 */
import { useEffect, useCallback } from "react";
import { usePaymentStore } from "../stores/paymentStore";
import { getPaymentStatus } from "../services/paymentLink.service";

export function usePaymentHistory(orderId: string, orderCreatedAt?: number) {
  const {
    paymentStatuses,
    isLoading,
    error,
    setPaymentStatuses,
    setLoading,
    setError,
  } = usePaymentStore();

  const fetchPaymentHistory = useCallback(async () => {
    if (!orderId || !orderCreatedAt) return [];

    setLoading(true);
    setError(null);

    try {
      const statuses = await getPaymentStatus(orderId, orderCreatedAt);
      setPaymentStatuses(statuses);
      return statuses;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch payment history";
      setError(errorMessage);
      console.error("usePaymentHistory error:", err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [orderId, orderCreatedAt, setPaymentStatuses, setLoading, setError]);

  // Fetch on mount and when orderId changes
  useEffect(() => {
    fetchPaymentHistory();
  }, [fetchPaymentHistory]);

  return {
    paymentStatuses,
    isLoading,
    error,
    refetch: fetchPaymentHistory,
  };
}
