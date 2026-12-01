import React, { useState, useMemo } from 'react';
import { ChevronUp} from 'lucide-react';
import { Icon } from "@nevioservicecenter/design-system";
import { FlightLabel } from './FlightLabel/FlightLabel';
import { ServiceInfo } from './ServiceInfo/ServiceInfo';
import { LayoverLabel } from './LayoverLabel/LayoverLabel';
import type { OverviewTabProps } from '../../../types';
import type { PassengerTypes } from '@/shared/services/searchPanel/api.models';
import { useSearchPanelData } from '@/common/hooks/use-search-panel-data';
import { DEFAULT_EXPANDED_CONNECTION, EMPTY_STATE_MESSAGES } from '../../../constants/index';
import { useLayoverCalculation } from './hooks/useLayoverCalculation';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import {
  generateFlightDetailsDisplay,
  generateBoundDetailsDisplay,
  formatTime
} from './overviewUtils';
import {
  processAllFlightData,
  createLayoverLookup,
  buildLayoverDisplayText,
  calculateSegmentServicesCount,
  toggleExpansionState
} from './overviewCalculations';
import * as styles from './OverviewTab.css';

const OverviewTab: React.FC<OverviewTabProps> = ({
  orderConfirmation,
  enableAddService = false,
  orderId,
  onTabChange,
  isManageOrderFlow = false,
}) => {
  const [expandedConnections, setExpandedConnections] = useState<{[key: number]: boolean}>(DEFAULT_EXPANDED_CONNECTION || { 0: true });
  const connections = orderConfirmation?.overviewTab?.connections || [];
  const { searchPanelData } = useSearchPanelData();
  const passengerTypes = useMemo(
    () => (searchPanelData?.passengertypes ?? []).filter(Boolean) as PassengerTypes[],
    [searchPanelData]
  );

  // Process all flight data for layover calculations (consistent hook calls)
  const allFlightData = processAllFlightData(
    connections,
    useLayoverCalculation
  );

  // Create layover lookup object
  const layoverLookup = useMemo(() => 
    createLayoverLookup(allFlightData), 
    [allFlightData]
  );

  // Toggle expansion state for a connection
  const toggleConnectionExpansion = (connectionIndex: number) => {
    setExpandedConnections(prev => 
      toggleExpansionState(prev, connectionIndex)
    );
  };

  const manageTripDropdownComponent = isManageOrderFlow
    ? UI_KEY_Translation.components.manageOrderOverviewManageTripDropdown
    : UI_KEY_Translation.components.orderConfirmationOverviewManageTripDropdown;

  const permissionFeatureUIID = isManageOrderFlow
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder;

  if (connections.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyBoundTitle}>
           <div className={styles.emptyStateIcon}><Icon variant='noflight' width="24px" height="24px" /></div>
           <div className={styles.emptyStateMessage}>{EMPTY_STATE_MESSAGES.NO_ACTIVE_ITINERARY}</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {connections.length > 0 && (
        <div className={styles.overallRouteHeader}>
          {/* Overall Route Display - Non-clickable */}
          <div className={styles.boundHeaderLeft}>
            <div className={styles.routeCodesContainer}>
              <span className={styles.routeCodes}>
                {(() => {
                  const connections = orderConfirmation.overviewTab.connections;
                  if (connections.length === 0) return '';
                  
                  const firstConnection = connections[0];
                  const lastConnection = connections[connections.length - 1];

                  const isRoundTrip =
                    connections.length > 1 &&
                    firstConnection.originCode === lastConnection.destinationCode;

                  const destinationCode = isRoundTrip
                    ? firstConnection.destinationCode
                    : lastConnection.destinationCode;
                  
                  return (
                    <>
                      {firstConnection.originCode}{' '}
                      <Icon variant={isRoundTrip ? 'roundtrip' : 'oneway'} 
                      color='black' height={'16px'}/>{' '}
                      
                      {destinationCode}
                    </>
                  );
                })()}
              </span>
              <div className={styles.flightDetails}>
                {generateFlightDetailsDisplay(
                  orderConfirmation.overviewTab.connections,
                  orderConfirmation.passenger,
                  passengerTypes
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Individual Bounds - Each Expandable */}
      {orderConfirmation.overviewTab.connections.map((connection: any, connectionIndex: number) => {
        const flights = connection.flightTab;

        return (
          <div key={connectionIndex} className={styles.firstConnection}>
            {/* Individual Bound Header - Clickable */}
            <ComponentVisibilityWrapper
              type="component"
              featureUI_ID={permissionFeatureUIID}
              componentUI_ID={manageTripDropdownComponent}
              defaultVisible={true}
              defaultEnable={true}
            >
            <div className={styles.overAllBound}>
            <div className={styles.boundHeader}>
              <div className={styles.boundHeaderLeft}>
                <div 
                  className={styles.clickableRouteInfo} 
                  onClick={() => toggleConnectionExpansion(connectionIndex)}
                  data-testid={`flight_bound${connectionIndex + 1}_header`}
                >
                  <ChevronUp
                    size={16}
                    className={`${styles.chevronIcon} ${expandedConnections[connectionIndex] ? styles.chevronCollapsed : styles.chevronExpanded}`}
                  />
                  <span className={styles.boundRouteCodes}>
                    {connection.originCode} - {connection.destinationCode}
                  </span>
                </div>
                <div className={styles.boundDetails}>
                  {generateBoundDetailsDisplay(connection, orderConfirmation.passenger, passengerTypes)}
                </div>
              </div>
            </div>

            {/* Connection Content - Only show when expanded */}
            {expandedConnections[connectionIndex] && (
              <div>
                {/* Individual Flight Segments */}
                {flights.map((segment: any, flightIndex: number) => {
                  const flightKey = `${connectionIndex}-${flightIndex}`;
                  const segmentFlight = segment.flight;
                  
                  if (!segmentFlight) return null;

                  // Calculate services count for this segment
                  const servicesCount = calculateSegmentServicesCount(segment, orderConfirmation);

                  // Use pre-calculated layover data from hooks
                  const layoverDisplay = buildLayoverDisplayText(
                    layoverLookup[flightKey],
                    segment
                  );

                    return (
                    <div key={flightKey} className={flightIndex > 0 ? styles.flightSeparator : ''}>
                      {/* Flight Label - Segment header bar */}
                      <FlightLabel
                        departureCode={segment.departureAirportCode}
                        arrivalCode={segment.arrivalCode}
                        segmentNumber={flightIndex + 1}
                        departureTime={formatTime(segment.departureDateTime)}
                        arrivalTime={formatTime(segment.arrivalDateTime)}
                        flightNumber={`${segmentFlight.airlineCode}${segmentFlight.flightNumber}`}
                        terminal={segment.departureTerminal}
                        servicesCount={servicesCount}
                        isNextDay={(() => {
                          if (!segment.departureDateTime || !segment.arrivalDateTime) return false;
                          const dep = new Date(segment.departureDateTime);
                          const arr = new Date(segment.arrivalDateTime);
                          return arr.getDate() !== dep.getDate() || arr.getMonth() !== dep.getMonth() || arr.getFullYear() !== dep.getFullYear();
                        })()}
                      />


                      {/* Service Info - Passenger list and categorized services */}
                      <ServiceInfo
                        orderConfirmation={orderConfirmation}
                        flightId={segmentFlight.id}
                        boundIndex={connectionIndex}
                        segment={segment}
                        enableAddService={enableAddService}
                        orderId={orderId}
                        onTabChange={onTabChange}
                        isManageOrderFlow={isManageOrderFlow}
                      />

                      {/* Layover Label - Shown between consecutive segments */}
                      <LayoverLabel layoverDisplay={layoverDisplay} />
                    </div>
                  );
                })}
              </div>
            )}
            </div>
            </ComponentVisibilityWrapper>
          </div>
        );
      })}
    </div>
  );
};

export default OverviewTab;