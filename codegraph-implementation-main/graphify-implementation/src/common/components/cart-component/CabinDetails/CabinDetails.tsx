import React, { useEffect } from "react";
import { Card, Button,CloseButton } from "@nevioservicecenter/design-system";
import { X } from "lucide-react";
import { getTranslatedServicesForSKU, setTranslationCache } from "@/modules/prime-booking/components/flight-result/utils/service-utils";
import { useI18n } from "@/common/contexts/i18n-context";
import { themeVars } from '@nevioservicecenter/design-system/theme';
import { type BoundRawData } from "@/modules/prime-booking/components/cart/models/BoundDetails/BoundDetails.model";

interface CabinDetailsProps {
  bound: BoundRawData;
  isOpen: boolean;
  onClose: () => void;
}

const CabinDetails: React.FC<CabinDetailsProps> = ({
  bound,
  isOpen,
  onClose,
}) => {
  const { labels } = useI18n();

  // Set up translation cache for service-utils
  useEffect(() => {
    setTranslationCache(labels);
  }, [labels]);

  if (!isOpen) return null;

  const { sku, dataList } = bound;


  const getFlightName = (flightId: string): string => {
    try {
      const flight = dataList?.flights?.[flightId];
      if (flight && flight.aircraftCode) {
        const aircraftName = dataList?.aircraft?.[flight.aircraftCode]?.name;
        return aircraftName || `Flight ${flight.marketingFlightNumber}`;
      }
      return `Flight ${flightId}`;
    } catch (error) {
      return `Flight ${flightId}`;
    }
  };



  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="relative w-[465px] max-h-[450px] m-4">
        <Card
          variant="default"
          size="medium"
          header={
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">
                {sku?.SKUName}
              </h3>
              {/* <button 
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close"
                data-testid="cabin_details_close_button"
              >
                <X size={20} />
              </button> */}
              <CloseButton size="small" onClick={onClose} />
            </div>
          }
        >
          <div className="space-y-0 mt-4 max-h-[60vh] overflow-y-auto [scrollbar-width:none]">
            {/* Services Section */}
            <Card
              variant="collapsible"
              header="Services"
              collapseIconColor={themeVars.color.primary1}
            >
                <div className="ml-7">
                  {(() => {
                    const translatedServices = getTranslatedServicesForSKU(sku, dataList?.services || {});
                    
                    if (translatedServices.length === 0 ){
                      return (
                            <div style={{
                              color: '#1F2937',
                              fontWeight: 'normal',
                              fontSize: '0.75rem',
                              lineHeight: '1.4'
                            }}>
                              No services available
                            </div>
                          );
                    }
                    else {
                    return (
                      <div className="text-xs space-y-2">
                        {translatedServices.map((service: string, index: number) => (
                          <div key={`service-${index}`} className="text-gray-700 text-xs leading-relaxed">
                            {service}
                          </div>
                        ))}
                      </div>
                    );}
                  })()}
                </div>
            </Card>

            {/* Section Separator */}
            <div className="px-4 my-2">
              <div className="border-t border-gray-200 shadow-sm"></div>
            </div>

            {/* Terms and Conditions Section */}
            <Card
              variant="collapsible"
              header="Terms and Condition"
              collapseIconColor={themeVars.color.primary1}
             
            >
                <div className="space-y-4 ml-7">
                  {sku.restrictions && sku.restrictions.length>0 ? 
                    (sku.restrictions as string[]).map((restriction, index) => (
                      <div key={restriction || index} className="text-gray-500 italic text-sm">
                        {dataList.restrictions[restriction]}
                      </div>
                    ))
                    :<div 
                      style={{
                        color: '#1F2937',
                        fontWeight: 'normal',
                        fontSize: '0.75rem',
                        lineHeight: '1.4'
                      }}
                    >
                        No terms and conditions available
                      </div>
                  }
                </div>
            </Card>
          </div>
          
            {/* Section Separator */}
          <div className="px-4 my-2">
              <div className="border-t border-gray-200 shadow-sm"></div>
          </div>
          <div className="flex justify-end mt-4">
            <Button
              size="medium"
              variant="primary"
              onClick={onClose}
            >
              Continue
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CabinDetails;