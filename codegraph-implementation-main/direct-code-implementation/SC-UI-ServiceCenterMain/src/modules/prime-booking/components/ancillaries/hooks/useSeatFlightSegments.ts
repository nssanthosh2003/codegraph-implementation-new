import { useMemo } from "react";
import { Flightsegments } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/types/segmentTab.types";
import { Segment } from "@/modules/prime-booking/components/ancillaries/models/service-catalogue.model";

interface UseSeatFlightSegmentsProps {
  segments?: Segment[];
}

export function useSeatFlightSegments({
  segments,
}: UseSeatFlightSegmentsProps): Flightsegments[] {
  return useMemo(
    () =>
      (segments || []).map((segment) => ({
        ...segment,
        label: segment.label || `${segment.origin}-${segment.destination}`,
      })),
    [segments]
  );
}
