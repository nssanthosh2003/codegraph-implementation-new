"use client";

import { useEffect, useState } from "react";
import { Toaster } from "@nevioservicecenter/design-system";
import { useAncillaryStore } from "@/modules/prime-booking/components/ancillaries/store/ancillary.store";
import { useSeatMapStore } from "@/modules/prime-booking/components/services/store/seatmapsStore";

export function ToasterMessage() {
  const serviceCatalogueError = useAncillaryStore((state) => state.error);
  const seatMapError = useSeatMapStore((state) => state.error);
  const [apiError, setApiError] = useState("");
  const [showToaster, setShowToaster] = useState(false);

  useEffect(() => {
    const currentError = serviceCatalogueError || seatMapError;

    if (!currentError) {
      setApiError("");
      setShowToaster(false);
      return;
    }

    setApiError(currentError);
    setShowToaster(true);
  }, [serviceCatalogueError, seatMapError]);

  const handleClose = () => {
    setApiError("");
    setShowToaster(false);
  };

  return (
    <Toaster
      variant="error"
      content={apiError}
      position="top-right"
      timer={5000}
      showToaster={showToaster}
      onClose={handleClose}
    />
  );
}
