"use client";

import { useGlobalStore } from "@/common/store/globalStore";
import { useI18n } from "@/common/contexts/i18n-context";
import { Button, Card } from "@nevioservicecenter/design-system";
import ComponentVisibilityWrapper from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import * as styles from "./RecommendationPanel.css";
import UI_KEY_Translation from "@/ui-key-translation.json"

export default function RecommendationPanel() {
  const { setRecommendationOpen, recommendationFilters } = useGlobalStore();
  const { getHomeLabel } = useI18n();

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={UI_KEY_Translation.features["recommendations"]}
      componentUI_ID={UI_KEY_Translation.components["recommendationSection"]}
      defaultVisible={true}
      defaultEnable={true}
    >
      <Card
        variant="headerCard"
        header={getHomeLabel("recommendation", "Recommendation")}
        onClose={()=>setRecommendationOpen(false)}
      >
      <div className={styles.container}>
        <div>
          <h4 className={styles.text}>
            {getHomeLabel("customer", "Customer")}
          </h4>
          <div className={styles.tabs}>
            {recommendationFilters.customer.map((filter: any) => (
              <Button
                variant="secondary"
                size="small"
                key={filter}
                testId={`rec-${
                  filter === "Flexible fare"
                    ? "flexible-fare"
                    : filter === "Family Seating"
                    ? "family-seating"
                    : filter === "Vegetarian meal"
                    ? "vegetarian-meal"
                    : "flexible-fare"
                }`}
              >
                {getHomeLabel(
                  filter === "Flexible fare"
                    ? "flexible_fare"
                    : filter === "Family Seating"
                    ? "family_seating"
                    : filter === "Vegetarian meal"
                    ? "vegetarian_meal"
                    : "flexible_fare",
                  filter
                )}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <h4 className={styles.text}>{getHomeLabel("airline", "Airline")}</h4>
          <div className={styles.tabs}>
            {recommendationFilters.airline.map((filter: any) => (
              <Button
                variant="secondary"
                size="small"
                key={filter}
                testId={`rec-${
                  filter === "Wi-Fi on board"
                    ? "wifi"
                    : filter === "Fast baggage service"
                    ? "fast-baggage"
                    : filter === "Low cancellation rate"
                    ? "low-cancel"
                    : "wifi"
                }`}
              >
                {getHomeLabel(
                  filter === "Wi-Fi on board"
                    ? "wifi_on_board"
                    : filter === "Fast baggage service"
                    ? "fast_baggage_service"
                    : filter === "Low cancellation rate"
                    ? "low_cancellation_rate"
                    : "wifi_on_board",
                  filter
                )}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </Card>
    </ComponentVisibilityWrapper>
  );
}
