import { ServicePrice } from "../../../models/service-catalogue.model";
import { useAncillaryStore } from "../../../store/ancillary.store";
import * as styles from "./PriceDisplay.css";

export default function PriceDisplay({ totalAmount, discount }: ServicePrice) {
  const { serviceCatalogue } = useAncillaryStore();
  if (!discount) {
    return (
      <span className={styles.amount}>
        {serviceCatalogue.currencyDetails.code} {totalAmount.toFixed(2)}
      </span>
    );
  }

  return (
    <span className={styles.wrapper}>
      <span className={styles.amount}>
        {serviceCatalogue.currencyDetails.code} {totalAmount.toFixed(2)}
      </span>
      <span className={styles.original}>
        {serviceCatalogue.currencyDetails.code}{" "}
        {discount.originalTotal?.toFixed(2) ?? "0.00"}
      </span>
    </span>
  );
}
