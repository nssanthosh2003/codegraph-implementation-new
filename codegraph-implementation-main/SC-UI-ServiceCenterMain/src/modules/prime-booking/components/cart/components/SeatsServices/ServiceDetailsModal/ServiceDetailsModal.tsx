import { Card, Icon } from "@nevioservicecenter/design-system";
import { X } from "lucide-react";
import { ComponentVisibilityWrapper } from "../../../../visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import { useSeatServiceStore } from "../../../../services/store/seat-service-store";
import { SegmentSeat, SegmentService } from '../../../models/SeatsServices/seatsServices.model';
import * as styles from "./ServiceDetailsModal.css";
import { useGlobalStore as useGlobalStores } from "@/common/store/store/globalStore";
import { useUiLocked } from "@/common/store/store/globalStore";
import { handleDeleteSeat } from "@/modules/prime-booking/components/ancillaries/components/AncillarySeats/utils/handleDeleteSeat"
import NoSelectionAvailable from './NoSelectionAvailable/NoSelectionAvailable';
import { useCart } from "../../../hooks/useCart";
import { formatCurrency } from "@/common/lib/currency-formatting";
import { useAncillaryStore } from "@/modules/prime-booking/components/ancillaries/store/ancillary.store";

interface ServiceDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  items: SegmentSeat[] | SegmentService[];
  serviceType: 'seats' | 'wifi' | 'meals' | 'others' | 'baggage' | 'bundles';
  currency: string;
  locale: string;
}

export default function ServiceDetailsModal({
  isOpen,
  onClose,
  title,
  items,
  serviceType,
  currency,
  locale,
}: ServiceDetailsModalProps) {
  const { setUpdateSeatFlightId } = useGlobalStores();
  const { handleServicesEdit, handleServicesDelete } = useCart();
  const { setActiveTab } = useSeatServiceStore();
  const uiLocked = useUiLocked();
  const currentFeatureUIID = useCurrentFeatureUIID();
  const activeStep = useGlobalStores((state) => state.activeStep);
  const bookingStep = useGlobalStores((state) => state.bookingStep);
  const isPaymentActive = activeStep === 'payment' || bookingStep === 'payment';
  const { serviceCatalogue, editAncillaryFromCart, hasInitialized } = useAncillaryStore();

  if (!isOpen) return null;

  const handleSeatEdit = (flightId: string, travelerId?: string) => {
    if (uiLocked) {
      return;
    }

    setUpdateSeatFlightId(flightId);
    setActiveTab('seats');
    
    // Update ancillary filters to show seats service and correct segment
    if (hasInitialized && serviceCatalogue.flightLabelDetailsMap) {
      // Find the flight details from the service catalogue
      const segmentFlights = serviceCatalogue.flightLabelDetailsMap["Segment"] || [];
      const matchingFlight = segmentFlights.find(flight => flight.flightId === flightId);
      
      if (matchingFlight) {
        // Use the specific passenger who owns the seat, or fallback to first passenger
        const currentPassengerId = travelerId || serviceCatalogue.passengers?.[0]?.id;
        
        // Update filters to show Seats service and the correct flight
        editAncillaryFromCart({
          serviceType: "Seats",
          passengerId: currentPassengerId,
          flightDetails: matchingFlight,
          serviceCategory: ""
        });
      }
    }
    
    onClose();
  };

  const mapSeatCharacteristicCode = (code: string): string | null => {
    return code === 'L' ? 'Extra Legroom' : null;
  };

  const renderSeats = () => {
    const segmentSeats = items as SegmentSeat[];

    return segmentSeats.map((segmentSeat, idx) => (
      <div key={segmentSeat.route} className={styles.flightSection}>
        <div className={styles.flightHeader}>{idx + 1}. {segmentSeat.route}</div>
        <div key={segmentSeat.route} className={styles.passengerSeatInfo}>
          {segmentSeat.noSelection ? (
            <NoSelectionAvailable type='Seat' airlineName={segmentSeat.operatingAirline} />
          ) : (
              <div key={segmentSeat.route} className={styles.passengerSeatInfo}>
                {segmentSeat.seats.map((confirmedSeat, detailIdx) => (
                  <div key={`${confirmedSeat.travelerId}-${detailIdx}`} className={styles.passengerRow}>
                    <div className={styles.passengerName}>{confirmedSeat.passengerName}</div>
                    {confirmedSeat.seatNumber ? (
                      <div className={styles.seatRow}>
                        <span className={styles.seatNumber}>{confirmedSeat.seatNumber}</span>
                        {Array.isArray(confirmedSeat.seatCharacteristics) && confirmedSeat.seatCharacteristics.length > 0 && (() => {
                          const meaningfulCharacteristics = confirmedSeat.seatCharacteristics
                            .map(char => {
                              if (typeof char === 'string') return char;
                              return mapSeatCharacteristicCode(char?.code || '');
                            })
                            .filter((c): c is string => c !== null && c !== ''); // Remove null/empty values

                          return meaningfulCharacteristics.length > 0 ? (
                            <span className={styles.seatNumber}>
                              {meaningfulCharacteristics.join(', ')}
                            </span>
                          ) : null;
                        })()}
                        <span className={styles.seatPrice}>
                          {formatCurrency(Number(confirmedSeat.price) || 0, currency)}
                        </span>
                        <div className={styles.seatActions}>
                          <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={UI_KEY_Translation.components["seatsSummary"]}
                            fieldUI_ID={UI_KEY_Translation.fields["seatsEditBtn"]}
                            defaultVisible={true}
                            defaultEnable={true}
                          >
                            <button
                              className={styles.actionButton}
                              disabled={uiLocked || isPaymentActive}
                              onClick={() => handleSeatEdit(segmentSeat.flightId, confirmedSeat.travelerId)}
                              aria-label="Edit seat"
                              data-testid={`EditSeat-${confirmedSeat.travelerId}-${detailIdx}`}
                            >
                              <Icon size="large" testId="icon-edit" variant="edit" />
                            </button>
                          </ComponentVisibilityWrapper>
                          <ComponentVisibilityWrapper
                            type="field"
                            featureUI_ID={currentFeatureUIID}
                            componentUI_ID={UI_KEY_Translation.components["seatsSummary"]}
                            fieldUI_ID={UI_KEY_Translation.fields["seatsDeleteBtn"]}
                            defaultVisible={true}
                            defaultEnable={true}
                          >
                            <button
                              className={styles.actionButton}
                              disabled={uiLocked || isPaymentActive}
                              onClick={async () => {
                                if (uiLocked || isPaymentActive) {
                                  return;
                                }

                                await handleDeleteSeat(segmentSeat.seatId, segmentSeat.flightId);
                                // await handleDeleteSeat(confirmedSeat.seatID ?? '', segmentSeat.flightId);
                                onClose();
                              }}
                              aria-label="Delete seat"
                              data-testid={`DeleteSeat-${confirmedSeat.travelerId}-${detailIdx}`}
                            >
                              <Icon size="large" testId="icon-delete" variant="delete" />
                            </button>
                          </ComponentVisibilityWrapper>
                        </div>                     
                      </div>
                      ) : ( 
                        <span className={styles.noSeatSelected}><Icon variant="warning"/> No Seat Selected</span>
                    )}
                  </div> 
                ))}
              </div>
            )}
        </div>
      </div>
    ));
  };

  const renderServices = () => {
    const segmentServices = items as SegmentService[];

    return segmentServices.map((segmentService, idx) => (
      <div key={`${segmentService.route}-${idx}`} className={styles.flightSection}>
        <div className={styles.flightHeader}>{idx + 1}. {segmentService.route}</div>
        <div key={segmentService.route} className={styles.passengerSeatInfo}>
        {segmentService.noSelection ? (
            <NoSelectionAvailable type={title} airlineName={segmentService.operatingAirline} />
          ) :segmentService.services.length === 0 ? (
          <div className={styles.passengerSeatInfo}>
            <span className={styles.noSeatSelected}><Icon variant="warning"/>  No {title} Selected</span>
          </div>
        ) : (
          <div className={styles.passengerSeatInfo}>
          {segmentService.services.map((service, sIdx) => (
            <div key={`${service.id}-${sIdx}`} className={styles.passengerRow}>
              <div className={styles.passengerName}>{service.passengerName}</div>
              <div className={styles.seatRow}>
                <span className={styles.serviceName}>{service.quantity}x {service.name}</span>
                <span className={styles.servicePrice}>
                  {formatCurrency(Number(service.price) || 0, currency)}
                </span>
                <div className={styles.seatActions}>
                  <ComponentVisibilityWrapper
                    type="field"
                    featureUI_ID={currentFeatureUIID}
                    componentUI_ID={UI_KEY_Translation.components["servicesSummary"]}
                    fieldUI_ID={UI_KEY_Translation.fields["servicesEditBtn"]}
                    defaultVisible={true}
                    defaultEnable={true}
                  >
                    <button
                      className={styles.actionButton}
                      disabled={uiLocked || isPaymentActive}
                      onClick={() => {
                        if (uiLocked || isPaymentActive) {
                          return;
                        }

                        handleServicesEdit(service);
                        onClose();
                      }}
                      aria-label={`Edit ${title}`}
                      data-testid={`EditService-${serviceType}-${sIdx}`}
                    >
                      <Icon size="large" testId="icon-edit" variant="edit" />
                    </button>
                  </ComponentVisibilityWrapper>
                  <ComponentVisibilityWrapper
                    type="field"
                    featureUI_ID={currentFeatureUIID}
                    componentUI_ID={UI_KEY_Translation.components["servicesSummary"]}
                    fieldUI_ID={UI_KEY_Translation.fields["servicesDeleteBtn"]}
                    defaultVisible={true}
                    defaultEnable={true}
                  >
                    <button
                      className={styles.actionButton}
                      disabled={uiLocked || isPaymentActive}
                      onClick={() => {
                        if (uiLocked || isPaymentActive) {
                          return;
                        }

                        handleServicesDelete(service);
                      }}
                      aria-label={`Delete ${title}`}
                      data-testid={`DeleteService-${serviceType}-${sIdx}`}
                    >
                      <Icon size="large" testId="icon-delete" variant="delete" />
                    </button>
                  </ComponentVisibilityWrapper>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
        </div>
      </div>
    ));
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modalContainer}>
        <Card
          variant="default"
          size="medium"
          header={
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{title}</h3>
              <button
                onClick={onClose}
                className={styles.closeButton}
                aria-label="Close"
                type="button"
              >
                <X size={20} />
              </button>
            </div>
          }
        >
          <div className={styles.modalContent}>
            {serviceType === 'seats' ? renderSeats() : renderServices()}
          </div>
        </Card>
      </div>
    </div>
  );
}