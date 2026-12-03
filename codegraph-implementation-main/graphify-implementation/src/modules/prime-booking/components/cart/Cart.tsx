import { useState } from 'react';
import FareSummary from './components/FareSummary/FareSummary';
import PassengerDetails from './components/PassengerDetails/PassengerDetails';
import SeatsServices from './components/SeatsServices/SeatsServices';
import BoundDetails from './components/BoundDetails/BoundDetails';
import { Button, Icon, Toaster } from '@nevioservicecenter/design-system';
import { TravelIcon } from '@/common/components/cart-component/custom-icons';
import { ComponentVisibilityWrapper } from '../visibility-wrapper/ComponentVisibilityWrapper';
import { useCart } from './hooks/useCart';
import { useUiLocked } from '@/common/store/store/globalStore';
import * as styles from './Cart.css';
import UI_KEY_Translation from '@/ui-key-translation.json';

export function Cart({ onTabChange, hideButton = false }: { onTabChange?: (tab: string) => void; hideButton?: boolean }) {
  const [showClearAllPopup, setShowClearAllPopup] = useState(false);
  const uiLocked = useUiLocked();
  const {
    connections,
    bookingStep,
    currentFeatureUIID,
    getHomeLabel,
    passengerDetails,
    totalPrice,
    currency,
    seatsAndServicesData,
    handleClearCart,
    getBoundCard,
    isCartEmpty,    isPaymentActive,    passengerWarning,
    setPassengerWarning
  } = useCart();

  const handleOpenClearAllPopup = () => {
    if (uiLocked) {
      return;
    }

    setShowClearAllPopup(true);
  };

  const handleCloseClearAllPopup = () => {
    setShowClearAllPopup(false);
  };

  const handleConfirmClearAll = () => {
    handleClearCart();
    setShowClearAllPopup(false);
  };

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components['cart']}
      defaultVisible={true}
      defaultEnable={true}
    >
      <Toaster
          variant="warning"
          content={passengerWarning || ''}
          position="top-right"
          timer={5000}
          showToaster={Boolean(passengerWarning)}
          onClose={()=>{setPassengerWarning(null)}}
      />
      <aside role="complementary" aria-labelledby="cart-heading" className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <h2 id="cart-heading" className={styles.cartTitle}>Cart Details</h2>
          </div>
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={currentFeatureUIID}
            componentUI_ID={UI_KEY_Translation.components['clearAllCartBtn']}
            defaultVisible={true}
            defaultEnable={true}
          >
            <Button
              variant="teritary"
              disabled={isPaymentActive || uiLocked}
              onClick={handleOpenClearAllPopup}
              testId="cart_clear_all"
            >
              {getHomeLabel('clear_all', 'Clear All')}
            </Button>
          </ComponentVisibilityWrapper>
        </header>

        <div className={styles.content}>
          {isCartEmpty ? (
            <div className={styles.emptyCart}>
              <TravelIcon size={48} className={styles.emptyCartIcon} />
              <p className={styles.emptyCartText}>
                {getHomeLabel('your_cart_is_empty', 'Your cart is empty')}
              </p>
              <p className={styles.emptyCartSubtext}>
                {getHomeLabel('add_flights_to_get_started', 'Add flights to get started')}
              </p>
            </div>
          ) : (
            <div className={styles.cartContent}>
              {connections.map((connection, index) => (
                <div key={`${connection.farecard.SKUName}-${index}`}>
                  <BoundDetails {...getBoundCard(connection, index)}/>
                  <div className={styles.divider}></div>
                </div>
              ))}

              {passengerDetails.groupedPassengers.length > 0 && (
                <div>
                  <PassengerDetails {...passengerDetails} />
                  <div className={styles.divider}></div>
                </div>
              )}

              {seatsAndServicesData?.itemsSummary && seatsAndServicesData.itemsSummary.length > 0 && (
                <div>
                  <SeatsServices {...seatsAndServicesData} />
                  
            
                </div>
              )}
            </div>
          )}
        </div>

        <div className={styles.fareSummary}>
          {!isCartEmpty && (
            <FareSummary
              totalPrice={totalPrice}
              currency={currency}
              onTabChange={onTabChange}
              hideButton={hideButton}
            />
          )}
        </div>

        {showClearAllPopup && (
          <>
            <div className={styles.deletePopupOverlay} onClick={handleCloseClearAllPopup} aria-hidden="true" />
            <div className={styles.deletePopupContainer} role="dialog" aria-modal="true" aria-label="Clear all cart items confirmation">
              <div className={styles.deletePopupCard}>
                <div className={styles.deleteIconBox}>
                  <Icon
                    color="#f61515"
                    height="32px"
                    testId="icon-custom-size"
                    variant="delete"
                    width="32px"
                  />
                </div>

                <p className={styles.deleteMessageText}>
                  Are you sure you want to clear the cart?
                </p>

                <div className={styles.deletePopupActions}>
                  <Button variant="secondary" onClick={handleCloseClearAllPopup} testId="cart_clear_all_cancel">
                    Cancel
                  </Button>
                  <Button variant="primary" disabled={uiLocked} onClick={handleConfirmClearAll} testId="cart_clear_all_confirm">
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </aside>
    </ComponentVisibilityWrapper>
  );
}
