import { useEffect, useState } from "react";
import * as styles from "./SeatsLeftPanel.css";
import { RadioButton, Icon } from "@nevioservicecenter/design-system";
import { SeatsLeftPanelModel, SeatBundlePassenger } from "../../types/SeatLeftPanel.types";
import { handleBundleSelection } from "../../utils/handleBundleSelection";

interface SeatsLeftPanelProps {
  seatBundles?: SeatsLeftPanelModel;
}

export function SeatsLeftPanel({ seatBundles }: SeatsLeftPanelProps) {
  const [currentPassengerIndex, setCurrentPassengerIndex] = useState(0);

  const passengerCount = seatBundles?.passengers?.length ?? 0;

  useEffect(() => {
    if (passengerCount === 0) {
      setCurrentPassengerIndex(0);
      return;
    }

    setCurrentPassengerIndex((previousIndex) =>
      Math.min(previousIndex, passengerCount - 1)
    );
  }, [passengerCount]);

  if (!seatBundles) {
    return (
      <div className={styles.nobundlecontainer}>
        <div className={styles.nobundles}>
          Select a seat to view available combos.
        </div>
      </div>
    );
  }


  if (passengerCount === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.nobundles}>
          No passengers available for this segment.
        </div>
      </div>
    );
  }

  const currentPassenger = seatBundles.passengers[Math.min(currentPassengerIndex, passengerCount - 1)];
  const getSelectedBundle = (passenger: SeatBundlePassenger) => { 
    return passenger?.availableBundles?.find(bundle=>bundle.seatBundleId===passenger.selectedBundle)
  };

  return (
    <div className={styles.container}>
      <div className={styles.bundles}>
        <div className={styles.heading}>
          <div className={styles.segmentDetail} >{seatBundles.routeLabel}</div>
          {/* <div className={styles.seatbundle}>
            {seatBundles.seatsWithBundlesCount} of{" "}
            {seatBundles.totalSelectedSeatsCount} selected seats have combos
          </div> */}
        </div>
        <div className={styles.passengerList}>
          {seatBundles.passengers.map((passenger, index) => {

            const selectedBundle = getSelectedBundle(passenger);

            return (
              <div className={styles.seatbundleouter} onClick={()=>setCurrentPassengerIndex(index)}>
                <div className={styles.seatbundleinner({active: currentPassengerIndex === index})}>
                  <div>
                    <div className={styles.seatpassenger}>
                      <div className={styles.leftText}>
                        <div className={styles.seatpax}>
                          {passenger.fullName}
                          {passenger.frequentFlyerNo
                            ? ` | ${passenger.frequentFlyerNo}`
                            : ""}
                        </div>
                        <span className={`${styles.seatnumber} ${styles.trun}`}
                        title={`${passenger.seatNumber}${selectedBundle ? ` + ${selectedBundle.label}` : ""}`}
                        >
                          {passenger.seatNumber} {selectedBundle ? ` + ${selectedBundle.label}` : ''}
                        </span>
                      </div>
                      <div>
                        <span className={styles.seatpax}>
                          {passenger.passengerType}{" "}
                          {passenger.passengerIndex}
                        </span>
                        <div className={styles.seatnumber}>
                          <span>{selectedBundle ? selectedBundle.price : passenger.seatPrice}</span>
                          {/* <Icon variant="info" color="#0C66E1" size="small" /> */}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {currentPassengerIndex === index && 
                <div className={styles.seatbundlelist}>
                  <span className={styles.bundlesAvailableText}>
                    Combos available for this seat
                  </span>
                  <div className={styles.noBundle}>
                    <RadioButton label="No Combo" checked={!currentPassenger.selectedBundle} onChange={() => {handleBundleSelection(currentPassenger.passengerId, seatBundles.flightId)}} />
                    <span className={styles.bundlePrice}>
                      {passenger.seatPrice}
                    </span>
                  </div>
                  {passenger.availableBundles.map((bundle) => (
                    <div className={styles.bundle}>
                      <span
                        className={styles.truncate}
                        title={`Seat + ${bundle.label}`}
                      >
                        <RadioButton
                          key={bundle.seatBundleId}
                          label={`Seat + ${bundle.label}`}
                          checked={passenger.selectedBundle===bundle.seatBundleId}
                          onChange={() => {handleBundleSelection(passenger.passengerId, seatBundles.flightId, bundle.seatBundleId)}}
                        />
                      </span>
                      {bundle.conflicts && <Icon variant="warning"/>}
                      <span className={styles.bundlePrice}>
                        {bundle.price}
                        {bundle.originalTotal && <span className={styles.discount}>{bundle.originalTotal}</span>}
                      </span>
                    </div>
                  ))}
                </div>
                }
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
}
