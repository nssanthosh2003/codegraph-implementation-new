import { PriceBreakdownProps } from "./PriceBreakdown.model";
import * as styles from "./PriceBreakdown.css";
import { Card, Icon } from "@nevioservicecenter/design-system";
import { TaxBreakdown } from "./TaxBreakdown/TaxBreakdown";
import { LoadingSpinner } from "../ui/loading-spinner";
import { SeatsAndServices } from "./SeatsAndServices/SeatsAndServices";
import { useI18n } from "@/common/contexts/i18n-context";
import { type HomeLabels } from "@/common/types/home-labels";

export function PriceBreakdown({
  isOpen,
  onClose,
  loading,
  error,
  passengers,
  total
}: PriceBreakdownProps) {
  const { getHomeLabel } = useI18n();

  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modalContainer}>
        <Card
          variant="default"
          size="medium"
          onClose={onClose}
          header={
            <div className={styles.headerTab}>
              <span>{getHomeLabel("price_breakdown" as keyof HomeLabels, "Price Breakdown")}</span>
              <button onClick={onClose}>
                <Icon variant="closeblack" />
              </button>
            </div>
          }
        >
          <div className={styles.cardContainer}>
            <div className={loading ? styles.scrollableContentLoading : styles.scrollableContent}>
              {loading ? (
                <div className={styles.loadingWrapper}><LoadingSpinner /></div>
              ) : error ? (
                <div>{error}</div>
              ) : (
                passengers.map((passenger, idx) => (
                  <div key={idx} className={idx === passengers.length - 1 ? styles.passengerSectionLast : styles.passengerSection}>
                    <div className={styles.passengerHeader}>
                      <span>
                        <strong>
                          {passenger.name}{passenger.name && ` | `}{passenger.passengerType}
                        </strong>
                      </span>
                    </div>
                    <div className={styles.sectionTitle}>{getHomeLabel("flights" as keyof HomeLabels, "Flights")}</div>
                    <div className={styles.row}>
                      <span>{getHomeLabel("base_fare" as keyof HomeLabels, "Base Fare")}</span>
                      <span>{passenger.flights.pricebreakdown.base}</span>
                    </div>
                    <TaxBreakdown
                      total={passenger.flights.pricebreakdown.totalTaxes}
                      datalist={passenger.flights.pricebreakdown.taxes}
                    />
                    {(passenger.seats || passenger.services.length > 0) && (
                      <SeatsAndServices seats={passenger.seats} services={passenger.services} />
                    )}
                  </div>
                ))
              )}
            </div>
            {!loading && !error && <div className={styles.bottomContainer}>
              <div className={styles.row}>
                <span>{getHomeLabel("flight_base_fare" as keyof HomeLabels, "Flight Base Fare")}</span>
                <span>{total?.flightsBaseFare}</span>
              </div>
              {total?.flightsFees && <div className={styles.row}>
                <span>{getHomeLabel("flight_fees" as keyof HomeLabels, "Flight Fees")}</span>
                <span>{total.flightsFees}</span>
              </div>}
              {total?.flightsTax && <div className={styles.row}>
                <span>{getHomeLabel("flight_tax" as keyof HomeLabels, "Flight Tax")}</span>
                <span>{total.flightsTax}</span>
              </div>}
              {total?.flightsSurcharge && <div className={styles.row}>
                <span>{getHomeLabel("flight_surcharge" as keyof HomeLabels, "Flight Surcharge")}</span>
                <span>{total.flightsSurcharge}</span>
              </div>}
              {total?.travelExtras && <div className={styles.row}>
                <span>{getHomeLabel("seats_and_services" as keyof HomeLabels, "Seats & Services")}</span>
                <span>{total.travelExtras}</span>
              </div>}
              <div className={styles.grandTotal}>
                <span>{getHomeLabel("grand_total" as keyof HomeLabels, "Grand Total")}</span>
                <span>{total?.grandTotal}</span>
              </div>
            </div>}
          </div>
        </Card>
      </div>
    </div>
  );
}
