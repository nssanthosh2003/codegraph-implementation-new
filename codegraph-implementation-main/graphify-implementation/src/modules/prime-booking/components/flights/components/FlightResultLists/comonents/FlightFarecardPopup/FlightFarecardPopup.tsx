import React from "react";
import * as styles from "./flightFarecardPopup.css";
import { FlightOption } from "../../../../models/FlightResultLists/flightData.models";

interface FlightFarecardPopupProps {
  flightOption: FlightOption;
  isOpen: boolean;
  onClose: () => void;
}

export function FlightFarecardPopup({
  flightOption,
  isOpen,
  onClose,
}: FlightFarecardPopupProps) {
  if (!isOpen) return null;

  const segment = flightOption.segments?.[0];
  const cabin = flightOption.cabins?.[0];
  const sku = cabin?.flightSKUs?.[0];

  return (
    <div className={styles.popupOverlay} onClick={onClose}>
      <div
        className={styles.popupContainer}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.popupHeader}>
          <h2 className={styles.popupTitle}>Flight Details</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.popupContent}>
          <div className={styles.popupSection}>
            <h3 className={styles.sectionTitle}>Flight Information</h3>
            <div className={styles.detailGrid}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Flight Number</span>
                <span className={styles.detailValue}>
                  {segment?.flightNumber || "N/A"}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Airline</span>
                <span className={styles.detailValue}>
                  {segment?.airlineCode || "N/A"}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Aircraft Type</span>
                <span className={styles.detailValue}>
                  {segment?.aircraft || "N/A"}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Duration</span>
                <span className={styles.detailValue}>
                  {segment?.flightTime || "N/A"}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.popupSection}>
            <h3 className={styles.sectionTitle}>Route Details</h3>
            <div className={styles.detailGrid}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Departure</span>
                <span className={styles.detailValue}>
                  {segment?.originAirport} - {segment?.departureTime}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Arrival</span>
                <span className={styles.detailValue}>
                  {segment?.destinationAirport} - {segment?.arrivalTime}
                </span>
              </div>

              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Connection Time</span>
                <span className={styles.detailValue}>
                  {segment?.connectionTime || "Direct"}
                </span>
              </div>
            </div>
          </div>

          {sku && (
            <div className={styles.popupSection}>
              <h3 className={styles.sectionTitle}>Pricing Details</h3>
              <div className={styles.detailGrid}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Base Fare</span>
                  <span className={styles.detailValue}>${sku.basePrice}</span>
                </div>

                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Taxes</span>
                  <span className={styles.detailValue}>${sku.taxes}</span>
                </div>

                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Total Fare</span>
                  <span className={styles.detailValue}>${sku.totalPrice}</span>
                </div>

                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Fare Class</span>
                  <span className={styles.detailValue}>{sku.fareClass}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
