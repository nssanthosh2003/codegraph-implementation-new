import { useState } from "react";
import { Card } from "@nevioservicecenter/design-system";
import ServiceDetailsModal from "./ServiceDetailsModal/ServiceDetailsModal";
import { ComponentVisibilityWrapper } from "../../../visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import {
  SeatsAndServices as SeatsAndServicesModel,
  CartSeat,
  CartService,
} from "../../models/SeatsServices/seatsServices.model";
import { useGlobalStore } from "@/common/store/globalStore";
import { useUiLocked } from "@/common/store/store/globalStore";
import * as styles from "./SeatsServices.css";

export default function SeatsAndServices({
  itemsSummary,
  actionVisible,
}: SeatsAndServicesModel) {
  const currentFeatureUIID = useCurrentFeatureUIID();
  const [selectedSummaryType, setSelectedSummaryType] = useState<string | null>(null);
  const { locale, cartSummaryFilterType, setCartSummaryFilterType } = useGlobalStore();
  const uiLocked = useUiLocked();
 
  if (!itemsSummary || itemsSummary.length === 0) return null;

  const selectedSummary = itemsSummary.find(
    (s) => s.type === selectedSummaryType,
  );

  // Map summary types to proper serviceType for modal - fully dynamic
  const getServiceType = (summaryType: string | null): string => {
    if (!summaryType) return "seats";

    const lowerType = summaryType.toLowerCase();

    // Special case for seats since they come from different source (not from Service model)
    if (lowerType === "seat" || lowerType === "seats") {
      return "seats";
    }

    // For all other services, use the serviceCategory as-is - completely dynamic
    // This works for any service type the ancillaries team creates
    return lowerType;
  };

  const serviceType = getServiceType(selectedSummaryType);
  const currency = selectedSummary?.items?.[0]
    ? (selectedSummary.items[0] as any).curCode || "EUR"
    : "EUR";

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components.cartSeatsAndServicesSection}
      defaultVisible={true}
      defaultEnable={true}
    >
      <div className={styles.container}>
        <Card
          variant="collapsible"
          header={<span style={{ fontSize: "14px" }}>Seats & Services</span>}
        >
          <div className={styles.content}>
            {itemsSummary.map((summary) => (
              <ComponentVisibilityWrapper
                key={summary.type}
                type="component"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components.cartSeatsAndServicesSection}
                defaultVisible={true}
                defaultEnable={true}
              >
                <div
                  className={styles.rectangleContainer}
                  onClick={() => {
                    if (uiLocked) {
                      return;
                    }
                    setCartSummaryFilterType(summary.type);

                    setSelectedSummaryType(summary.type)
                  }}
                >
                  <div className={styles.itemCount}>
                    {summary.count}x {summary.type}
                  </div>
                  <div className={styles.itemPrice}>{summary.totalPrice}</div>
                </div>
              </ComponentVisibilityWrapper>
            ))}
          </div>
        </Card>
        <div className={styles.divider}></div>

        {/* {selectedSummary && (
          <ServiceDetailsModal
            isOpen={true}
            onClose={() => setSelectedSummaryType(null)}
            title={selectedSummaryType || ''}
            items={selectedSummary.items}
            serviceType={serviceType as any}
            currency={currency}
            locale={locale}
          />
        )} */}
      </div>
    </ComponentVisibilityWrapper>
  );
}
