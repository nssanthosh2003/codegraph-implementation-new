import React from 'react';
import { getFlightName } from '../../utils/flightDataProcessors';
import { formatAmenityText, processServiceData } from '../../utils/service-utils';

interface FlightSegmentServicesProps {
  services: any[];
  flightSearchResponse: any;
  type: 'services' | 'amenities';
  amenitiesMap?: {[key: string]: Array<string> | undefined};
}

const FlightSegmentServices: React.FC<FlightSegmentServicesProps> = ({ 
  services, 
  flightSearchResponse, 
  type,
  amenitiesMap
}) => {
  // Use utility functions for processing flight data and services
    const serviceData = flightSearchResponse?.dataLists?.services?.[serviceKey];
    
    if (serviceData && typeof serviceData === 'object' && serviceData.serviceType === 'freeCheckedBaggage') {
      // Handle checked baggage with multiple characteristics
      const serviceDescription = serviceData.serviceDescription;
      if (Array.isArray(serviceDescription) && serviceDescription[0]?.baggageCharacteristics) {
        const baggage = serviceDescription[0];
        const descriptions: string[] = [];
        
        if (baggage.quantity) {
          descriptions.push(`${baggage.quantity} piece${baggage.quantity > 1 ? 's' : ''} of checked baggage`);
        }
        
        // Process each baggage characteristic separately
        baggage.baggageCharacteristics.forEach((char: any) => {
          if (char.description) {
            if (char.description.includes('BAG')) {
              const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
              if (weightPolicy) {
                descriptions.push(`Standard baggage up to ${weightPolicy.value}kg`);
              }
            } else if (char.description.includes('MUSICAL INSTRUMENT')) {
              const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
              descriptions.push(weightPolicy ? `Musical instruments up to ${weightPolicy.value}kg` : 'Musical instruments allowed');
            } else if (char.description.includes('MEDIA EQUIPMENT')) {
              const weightPolicy = char.policyDetails?.find((p: any) => p.type === 'weight' && p.unit === 'kilogram');
              descriptions.push(weightPolicy ? `Media equipment up to ${weightPolicy.value}kg` : 'Media equipment allowed');
            } else if (char.description.includes('BICYCLE')) {
              descriptions.push('Bicycles allowed');
            }
          }
        });
        
        return descriptions.length > 0 ? descriptions : ['Checked baggage included'];
      }
    }
    
    // Handle other service types
    if (serviceData && typeof serviceData === 'object') {

      if (serviceData.serviceType) {
        const formattedServiceType = String(serviceData.serviceType)
          .replace(/([A-Z])/g, ' $1')
          .toLowerCase()
          .trim()
          .replace(/^./, (str: string) => str.toUpperCase());
        
        const serviceDescription = serviceData.serviceDescription;
        if (Array.isArray(serviceDescription) && serviceDescription[0]?.quantity) {
          const quantity = serviceDescription[0].quantity;
          const weightUnit = serviceDescription[0].weightUnit;
          
          // Use appropriate unit based on weightUnit
          let unit = 'item';
          if (weightUnit === 'kilogram') {
            unit = 'kg';
          } else if (weightUnit === 'pound') {
            unit = 'lb';
          } else if (weightUnit === 'gram') {
            unit = 'g';
          }
          
          // For weight units, don't pluralize; for items, do pluralize
          const displayText = weightUnit ? 
            `${formattedServiceType}: ${quantity} ${unit}` : 
            `${formattedServiceType}: ${quantity} ${unit}${quantity > 1 ? 's' : ''}`;
            
          return [displayText];
        }
        
        return [formattedServiceType];
      }
      
      const meaningfulData = Object.entries(serviceData)
        .filter(([k, v]) => v && k !== 'isAmentity' && k !== 'isAmenity' && k !== 'serviceCode')
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
      

      return meaningfulData ? [meaningfulData] : ['Service available'];
    }
    
    return serviceData ? [String(serviceData)] : [`${type === 'services' ? 'Service' : 'Amenity'}: ${serviceKey}`];
  };

  if (!services || services.length === 0) {
    return (
      <div className="text-gray-500 italic text-xs">
        No {type} information available
      </div>
    );
  }

  // Additional check for services that exist but are empty or invalid
  const hasValidServices = services.some((skuService: any) => 
    skuService && 
    skuService.services && 
    Array.isArray(skuService.services) && 
    skuService.services.length > 0
  );

  if (!hasValidServices) {
    return (
      <div className="text-gray-500 italic text-xs">
        No {type} information available
      </div>
    );
  }

  return (
    <div className="text-xs space-y-3">
      {services.map((skuService: any, segmentIndex: number) => {
        const flightId = skuService.flightId;
        const segmentServices = skuService.services || [];
        
        // Filter services/amenities based on type
        const filteredServices = segmentServices.filter((serviceKey: string) => {
          if (type === 'services') {
            return !serviceKey.startsWith('AMEN');
          } else {
            return serviceKey.startsWith('AMEN');
          }
        });

        if (filteredServices.length === 0) {
          return (
            <div key={`${flightId}-${segmentIndex}`} className="border-l-2 border-blue-200 pl-3">
              <div className="font-semibold text-gray-800 text-xs mb-1">
                {getFlightName(flightId)}
              </div>
              <div className="text-gray-500 italic text-xs">
                No {type} for this flight segment
              </div>
            </div>
          );
        }

        const processedItems: any[] = [];
        
        if (type === 'amenities' && amenitiesMap) {
          // Use amenitiesMap for amenities processing - create single meaningful strings
          filteredServices.forEach((serviceKey: string) => {

            const amenityData = amenitiesMap[serviceKey];
            if (amenityData && Array.isArray(amenityData)) {
              // Format the amenity data into a single meaningful string
              const formattedText = formatAmenityText(amenityData);
              if (formattedText) {
                processedItems.push({
                  type: 'amenity',
                  serviceKey,
                  data: formattedText
                });
              }
            } else {
              processedItems.push({
                type: 'amenity',
                serviceKey,
                data: `Amenity: ${serviceKey}`
              });
            }
          });
        } else {
          // Use existing logic for services
          filteredServices.forEach((serviceKey: string) => {
            const serviceDescriptions = processServiceData(serviceKey);
            processedItems.push(...serviceDescriptions.map(desc => ({
              type: 'service',
              data: desc
            })));
          });
        }

        return (
          <div key={`${flightId}-${segmentIndex}`} className="border-l-2 border-blue-200 pl-3">
            <div className="font-semibold text-gray-800 text-xs mb-1">
              {getFlightName(flightId)}
            </div>
            {processedItems.length > 0 ? (
              type === 'amenities' && amenitiesMap ? (
                // Special rendering for amenities with improved formatting
                <div className="pr-1">
                  <div className="space-y-1">
                    {processedItems.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex text-xs leading-relaxed">
                        <span className="text-gray-700 mr-2 flex-shrink-0 mt-0.5">•</span>
                        <div className="text-gray-700 flex-1">
                          {typeof item.data === 'string' ? item.data : item.data.join(' ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                // Regular rendering for services (unchanged)
                <ul className="space-y-0.5">
                  {processedItems.map((item, itemIndex) => (
                    <li key={itemIndex} className="text-gray-700 text-xs leading-relaxed">
                      • {typeof item === 'string' ? item : item.data}
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <div className="text-gray-500 italic text-xs">
                No {type} for this flight segment
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

export default FlightSegmentServices;
