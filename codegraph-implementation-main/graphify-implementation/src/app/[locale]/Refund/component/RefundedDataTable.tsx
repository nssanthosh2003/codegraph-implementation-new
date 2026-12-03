"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import CollapsibleCard from "./collabsiblecard";
import { mapRefundData } from "../utils/refundMapper";
import type { Amount } from "../types/refund.type";
import * as styles from "./RefundedDataTable.css";
import { Icon } from "@nevioservicecenter/design-system";
import AmountPopup from "./AmountPopup";
import { formatedText } from "../constantvalues";

function formatAmountWithCode(value: number, currencyCode: string): string {
  const code = currencyCode;
  const num = (value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${code} ${num}`;
}

function getAmountTotal(amount?: Amount): number {
  if (!amount) return 0;
  const taxTotal = (amount.taxes).reduce((sum, tax) => sum + (tax.value), 0);
  return (amount.baseFare) + taxTotal;
}

function getPaymentLabel(paymentType: string, cardNumber: string): string {
  if (!paymentType) return "";
  const isCard = paymentType.toLowerCase().includes("card");
  if (isCard && cardNumber) {
    const last4 = cardNumber.slice(-4);
    return `Paid with Card ${last4}`;
  }
  return `Paid with ${paymentType}`;
}

function getRefundLabel(paymentType: string, cardNumber: string): string {
  if (!paymentType) return "";
  const isCard = paymentType.toLowerCase().includes("card");
  if (isCard && cardNumber) {
    const last4 = cardNumber.slice(-4);
    return `Refund to Card ${last4}`;
  }
  return `Refund to ${paymentType}`;
}

function getPassengerDisplayName(
  firstName: string,
  lastName: string,
): string {
  const fullName = `${firstName} ${lastName}`.trim();
  return fullName;
}

function getPassengerTypeLabel(passengerType: string): string {
  return passengerType.trim();
}

function getPassengerSummary(
  passengerEntry: ReturnType<typeof mapRefundData>[number]
) {
  const currencyCode = passengerEntry.services[0]?.currencycode;
  const paidAmount = passengerEntry.services.reduce(
    (sum, service) => sum + getAmountTotal(service.totalAmount),
    0
  );
  const cancellationFee = passengerEntry.services.reduce(
    (sum, service) => sum + getAmountTotal(service.penalityAmount),
    0
  );
  const refundedAmount = passengerEntry.services.reduce(
    (sum, service) => sum + getAmountTotal(service.refundedAmount),
    0
  );
  const uniqueStatuses = [
    ...new Set(passengerEntry.services.map((service) => service.status)),
  ];
  const status = uniqueStatuses.length === 1 ? uniqueStatuses[0] : formatedText.refundable;

  return {
    currencyCode,
    paidAmount,
    cancellationFee,
    refundedAmount,
    status,
  };
}

export default function RefundedDataTable() {
  const passengerRefunds = mapRefundData();
  const [openCards, setOpenCards] = useState<Record<string, boolean>>(
    Object.fromEntries(
      passengerRefunds.map((entry, index) => [entry.passengerId, index === 0])
    )
  );

  const [activePopup, setActivePopup] = useState<string | null>(null);

  const togglePopup = (key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePopup((prev) => (prev === key ? null : key));
  };

  const closePopup = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePopup(null);
  };

  const togglePassengerCard = (passengerId: string) => {
    setOpenCards((prev) => ({
      ...prev,
      [passengerId]: !prev[passengerId],
    }));
  };

  if (passengerRefunds.length === 0) {
    return (
      <section className={styles.container}>
        <h2 className={styles.title}>Refunded Data</h2>
        <p className={styles.emptyState}>No refund records available.</p>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <h2 className={styles.title}>Passenger Composition</h2>
      <div className={styles.cardsWrapper}>
        {passengerRefunds.map((passengerEntry) => {
          const summary = getPassengerSummary(passengerEntry);
          const passengerName = getPassengerDisplayName(
            passengerEntry.firstName,
            passengerEntry.lastName,
          );
          const passengerType = getPassengerTypeLabel(
            passengerEntry.passengerType
          );

          return (
            <CollapsibleCard
              key={passengerEntry.passengerId}
              title={
                <div className={styles.cardTitleWrap}>
                  <span
                    className={styles.cardTitleMain}
                  >{`${passengerName} | ${passengerType}`}</span>
                  <span className={styles.cardTitleSubheadline}>
                      <span className={styles.HeadPrimary}>
                        <span className={styles.paidAmountRow}>
                          <ChevronDown
                            size={16}
                            className={
                              openCards[passengerEntry.passengerId]
                                ? styles.paidAmountChevronOpen
                                : styles.paidAmountChevron
                            }
                          />
                          <span>Paid Amount{" "}</span>
                          <span className={styles.summaryAmount}>
                            {formatAmountWithCode(
                              summary.paidAmount,
                              summary.currencyCode
                            )}
                          </span>
                          <span>
                        Cancellation Fee {" "}
                        <span className={
                          summary.cancellationFee === 0
                            ? styles.summaryRedText
                              : styles.summaryAmount
                        }>
                          {formatAmountWithCode(
                            summary.cancellationFee,
                            summary.currencyCode
                          )}
                        </span>
                      </span>
                        </span>
                      
                      </span>
                  </span>
                </div>
              }
              isOpen={!!openCards[passengerEntry.passengerId]}
              onToggle={() => togglePassengerCard(passengerEntry.passengerId)}
              headerContent={
                <div className={styles.cardHeaderSummary}>
                  <div className={styles.cardHeaderTopRow}>
                    <span
                      className={
                        summary.status.toLowerCase() === formatedText.refundable.toLowerCase()
                          ? styles.greenText
                          : styles.redText
                      }
                    >
                      {summary.status?.toLowerCase() === formatedText.refundable.toLowerCase()
                            ? formatedText.refundable
                            : formatedText.nonrefundable}
                    </span>
                  </div>
                  <div className={styles.cardHeaderBottomRow}>
                    <span className={styles.cardHeaderRefunded}>
                      {formatAmountWithCode(
                        summary.refundedAmount,
                        summary.currencyCode
                      )}
                    </span>
                  </div>
                </div>
              }
              isOrderConfirmation={false}
              isPassengerDetails={true}
            >
              <table className={styles.table}>
                <colgroup>
                  <col className={styles.colServiceFare} />
                  <col className={styles.colAmount} />
                  <col className={styles.colAmount} />
                  <col className={styles.colAmount} />
                  <col className={styles.colAmount} />
                  <col className={styles.colStatus} />
                </colgroup>
                <thead>
                  <tr>
                    <th className={styles.tableHeadCell} scope="col">
                      Documents
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      Amount Paid
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      Used Amount
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      Penalty
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      Refund Amount
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {passengerEntry.services.map((service, serviceIndex) => (
                    <tr
                      key={`${passengerEntry.passengerId}-${service.serviceTypeId}-${serviceIndex}`}
                    >
                      {/* Service/Fare: type + ID below */}
                      <td className={styles.tableCell}>
                        <div className={styles.cellStack}>
                          <span className={styles.cellPrimary}>
                            {service.serviceType?.toLowerCase().includes("ticket") ? formatedText.eticket : service.serviceType}
                          </span>
                          <span className={styles.cellSecondary}>
                            {service.serviceTypeId}
                          </span>
                        </div>
                      </td>
                      {/* Amount Paid: amount + payment label below */}
                      <td className={styles.tableCell}>
                        <div className={styles.cellStack}>
                          <span className={styles.cellPrimary}>
                            {formatAmountWithCode(
                              getAmountTotal(service.totalAmount),
                              service.currencycode
                            )}
                            <AmountPopup
                              amount={service.totalAmount}
                              currencyCode={service.currencycode}
                              serviceType={service.serviceType}
                              serviceTypeId={service.serviceTypeId}
                              popupKey={`paid-${passengerEntry.passengerId}-${serviceIndex}`}
                              totalLabel="Total Amount Paid"
                              activePopup={activePopup}
                              onToggle={togglePopup}
                              onClose={closePopup}
                            >
                              <span className={styles.InfoIcon}><Icon variant="info" size="small" color="blue" /></span>
                            </AmountPopup>
                          </span>
                          {service.payment.paymentType && (
                            <span className={styles.cellSecondary}>
                              {getPaymentLabel(
                                service.payment.paymentType,
                                service.payment.cardNumber
                              )}
                              
                            </span>
                          )}
                        </div>
                      </td>
                      {/* Used Amount */}
                      <td className={`${styles.tableCell} ${styles.tableCellTopAlign}`}>
                        <span className={styles.cellPrimary}>
                          {formatAmountWithCode(
                            getAmountTotal(service.usedAmount),
                            service.currencycode
                          )}
                          <AmountPopup
                            amount={service.usedAmount}
                            currencyCode={service.currencycode}
                            serviceType={service.serviceType}
                            serviceTypeId={service.serviceTypeId}
                            popupKey={`used-${passengerEntry.passengerId}-${serviceIndex}`}
                            activePopup={activePopup}
                            onToggle={togglePopup}
                            onClose={closePopup}
                          >
                            <span className={styles.InfoIcon}><Icon variant="info" size="small" color="blue" /></span>
                          </AmountPopup>
                        </span>
                      </td>
                      {/* Penalty */}
                      <td className={`${styles.tableCell} ${styles.tableCellTopAlign}`}>
                        <span
                          className={
                            getAmountTotal(service.penalityAmount) === 0
                              ? styles.redText
                              : styles.cellPrimary
                          }
                        >
                          {formatAmountWithCode(
                            getAmountTotal(service.penalityAmount),
                            service.currencycode
                          )}
                          <AmountPopup
                            amount={service.penalityAmount}
                            currencyCode={service.currencycode}
                            serviceType={service.serviceType}
                            serviceTypeId={service.serviceTypeId}
                            popupKey={`penalty-${passengerEntry.passengerId}-${serviceIndex}`}
                            activePopup={activePopup}
                            onToggle={togglePopup}
                            onClose={closePopup}
                          >
                            <span className={styles.InfoIcon}><Icon variant="info" size="small" color="blue" /></span>
                          </AmountPopup>
                        </span>
                      </td>
                      {/* Refund Amount: amount + refund destination below */}
                      <td className={styles.tableCell}>
                        <div className={styles.cellStack}>
                          <span className={styles.cellPrimary}>
                            {formatAmountWithCode(
                              getAmountTotal(service.refundedAmount),
                              service.currencycode
                            )}
                            <AmountPopup
                              amount={service.refundedAmount}
                              currencyCode={service.currencycode}
                              serviceType={service.serviceType}
                              serviceTypeId={service.serviceTypeId}
                              popupKey={`refund-${passengerEntry.passengerId}-${serviceIndex}`}
                              activePopup={activePopup}
                              onToggle={togglePopup}
                              onClose={closePopup}
                            >
                              <span className={styles.InfoIcon}><Icon variant="info" size="small" color="blue" /></span>
                            </AmountPopup>
                          </span>
                          {service.payment.paymentType && (
                            <span className={styles.cellSecondary}>
                              {getRefundLabel(
                                service.payment.paymentType,
                                service.payment.cardNumber
                              )}
                            </span>
                          )}
                        </div>
                      </td>
                      {/* Status */}
                      <td className={`${styles.tableCell} ${styles.tableCellTopAlign}`}>
                        <span
                          className={
                            service.status && service.status.toLowerCase() === formatedText.refundable.toLowerCase()
                              ? styles.greenText
                              : styles.redText
                          }
                        >
                          {service.status?.toLowerCase() === formatedText.refundable.toLowerCase()
                            ? formatedText.refundable
                            : formatedText.nonrefundable}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CollapsibleCard>
          );
        })}
      </div>
    </section>
  );
}
