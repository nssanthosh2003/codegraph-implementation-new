import { Info } from "lucide-react"
import { useI18n } from '@/common/contexts/i18n-context';
import { Tooltip } from '@nevioservicecenter/design-system';
import { FlightTooltipExtractor } from '../../utils/flightTooltipExtractor';
import { FlightTooltipData } from '../../models/flightTooltip.models';
import { FlightResponse } from '../../models/responseMapper.models';

interface FlightDetailsPopupProps {
  isOpen: boolean
  onClose: () => void
  flight: any
  segments: any[]
  flights: Record<string, any>
  dataLists: any
  // New props for tooltip data extraction
  flightResponse?: FlightResponse
  connectionIndex?: number
  flightProductKey?: string
}

// Tooltip Content Component for Flight Details
const FlightTooltipContent = ({ tooltipData }: { tooltipData: FlightTooltipData | null }) => {
  if (!tooltipData) {
    return <div className="p-3 text-sm text-gray-500">Flight details not available</div>
  }

  return (
    <div className="p-4 max-w-sm">
      {/* Travel Duration */}
      <div className="mb-3 text-sm font-semibold text-gray-800">
        Travel Duration: {tooltipData.totalDurationFormatted}
      </div>

      {/* Segments */}
      {tooltipData.segments.map((segmentData, index) => {
        const isLastSegment = index === tooltipData.segments.length - 1;
        const layover = tooltipData.layovers?.[index];

        return (
          <div key={`${segmentData.flightNumber}-${index}`} className="mb-4 last:mb-0">
            {/* Flight Info */}
            <div className="space-y-2">
              {/* Departure */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold">{segmentData.departureTime}</div>
                  <div className="text-xs text-gray-600">
                    {segmentData.departureAirportCode} - {segmentData.departureAirportName}
                    {segmentData.departureTerminal && ` T${segmentData.departureTerminal}`}
                  </div>
                </div>
                <div className="text-xs text-gray-500">{segmentData.durationFormatted}</div>
              </div>

              {/* Arrival */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold">{segmentData.arrivalTime}</div>
                  <div className="text-xs text-gray-600">
                    {segmentData.arrivalAirportCode} - {segmentData.arrivalAirportName}
                    {segmentData.arrivalTerminal && ` T${segmentData.arrivalTerminal}`}
                  </div>
                </div>
              </div>

              {/* Flight Details */}
              <div className="text-xs text-gray-500 border-t pt-2">
                <div>{segmentData.flightNumber} | {segmentData.aircraftName}</div>
                <div>Operated by {segmentData.airlineName}</div>
              </div>
            </div>

            {/* Layover */}
            {layover && !isLastSegment && (
              <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-800">
                {layover.durationFormatted} Layover in {layover.city}
              </div>
            )}
          </div>
        );
      })}
    </div>
  )
}

export default function FlightDetailsPopup({ 
  isOpen, 
  onClose, 
  flight, 
  segments, 
  flights, 
  dataLists,
  flightResponse,
  connectionIndex = 0,
  flightProductKey = ''
}: FlightDetailsPopupProps) {
  const { getHomeLabel } = useI18n();
  
  // Extract structured tooltip data if available using unique key
  const tooltipData: FlightTooltipData | null = flightResponse && flightProductKey
    ? FlightTooltipExtractor.extractTooltipData(flightResponse, connectionIndex, flightProductKey)
    : null;
  
  console.log('🔍 Popup extracting tooltip data with key:', flightProductKey);
  console.log('🔍 Extracted tooltip data:', tooltipData);

  // Return Tooltip component instead of modal
  return (
    <Tooltip 
      content={<FlightTooltipContent tooltipData={tooltipData} />}
      position="rightside"
      style={{ zIndex: 10000, position: 'fixed' }}
    >
      {/* <button className="p-1 hover:bg-gray-100 rounded-full" aria-label="Flight Details">
        <Info size={16} className="text-blue-600" />
      </button> */}
    </Tooltip>
  )
}