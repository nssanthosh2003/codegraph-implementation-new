import { useState, useCallback } from "react";
import { editServicesCatalogue, editPostOrderServicesCatalogue } from "../service/ancillary.edit.service";
import { Service } from "../models/service-catalogue.model";

export const useEditServices = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const editServices = useCallback(
    async (
      checkoutId: string,
      storedServices: Service[],
      selectedServices: Service[],
      orderId?: string,
      clientFactToken?: string,
      lastName?: string
    ) => {
      setLoading(true);
      setError(null);

      try {
        // If orderId is provided, we're in manage order flow (post order)
        // Otherwise, we're in create order flow (checkout)
        const response = orderId 
          ? await editPostOrderServicesCatalogue(
              orderId,
              storedServices,
              selectedServices,
              clientFactToken,
              lastName
            )
          : await editServicesCatalogue(
              checkoutId,
              storedServices,
              selectedServices,
            );
        return response;
      } catch (err) {
        console.error("Error calling edit services", err);
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { editServices, loading, error };
};
