import * as styles from "./AncillaryLeftPanel.css";
import * as T from "../../Ancillary.types";
import {
  getMinPriceByCategory,
  getServiceUnitLabel,
} from "../../utils/ancillary.utils";

function PanelItem({
  item,
  onClick,
  isActive,
  minPrice,
  currencyCode,
  serviceType,
  minDiscountedPrice,
}: T.PanelItemProps) {
  const formattedPrice = minPrice !== undefined ? minPrice : null;

  return (
    <button
      className={`${styles.AncillaryPanelItem} ${isActive ? styles.AncillaryActivePanel : ""}`}
      onClick={() => onClick(item)}
    >
      <div className={styles.PanelItemHeader}>
        <div className={styles.PanelItemTitle}>{item}</div>
        {minPrice !== undefined && formattedPrice !== null && (
          <div className={styles.PanelItemPrice}>
            From{" "}
            {minDiscountedPrice ? (
              <>
                <span>
                  {currencyCode} {minDiscountedPrice}
                </span>
                <span className={styles.strikethroughPrice}>
                  {currencyCode} {formattedPrice}
                </span>
              </>
            ) : (
              <span className={styles.PanelItemPrice}>
                {currencyCode+" "} 
                {formattedPrice}
              </span>
            )}
          </div>
        )}
      </div>
      {minPrice !== undefined && formattedPrice !== null && (
        <div className={`${styles.PanelItemUnitText} ${styles.PanelSmallFont}`}>
          per {getServiceUnitLabel(serviceType)}
        </div>
      )}
    </button>
  );
}
export default function AncillaryLeftPanel({
  selectedCategory,
  panelItems,
  services,
  currencyDetails,
  dispatch,
  serviceType,
  currentFlightDetails,
}: T.AncillaryLeftPanelProps) {
  const minPriceMap = getMinPriceByCategory(services, currentFlightDetails);
  const emptyCategoryPrice = { minActual: undefined, minDiscounted: undefined };

  const handleCategoryClick = (categoryName: string) => {
    dispatch({
      type: "UPDATE_FILTERS",
      payload: { serviceCategory: categoryName },
    });
  };

  return (
    <div className={styles.LeftPanelContainer}>
      {panelItems.map((item) => {
        const categoryPrice = minPriceMap[item] ?? emptyCategoryPrice;

        return (
          <PanelItem
            isActive={selectedCategory === item}
            key={item}
            item={item}
            onClick={handleCategoryClick}
            minPrice={categoryPrice.minActual}
            minDiscountedPrice={categoryPrice.minDiscounted}
            currencyCode={currencyDetails?.code}
            serviceType={serviceType}
          />
        );
      })}
    </div>
  );
}
