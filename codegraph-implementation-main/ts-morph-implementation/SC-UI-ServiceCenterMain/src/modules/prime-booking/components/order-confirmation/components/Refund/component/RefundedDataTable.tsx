"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import CollapsibleCard from "./collabsiblecard";
import { mapRefundData } from "../utils/refundMapper";
import * as styles from "./RefundedDataTable.css";
import { Icon } from "@nevioservicecenter/design-system";
import { LoadingSpinner } from "@/common/components/ui/loading-spinner";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import AmountPopup from "./AmountPopup";
import { formatedText } from "../constantvalues";
import { useRefundStore } from "../store/RefundStore";
import { useGlobalStore } from "@/common/store/store/globalStore";
import { useI18n } from "@/common/contexts/i18n-context";
import {
  formatAmountWithCode,
  getAmountTotal,
  getPaymentLabel,
  getRefundLabel,
  getPassengerDisplayName,
  getPassengerTypeWithIndex,
  getPassengerSummary,
} from "../utils/refundTableUtils";

interface RefundedDataTableProps {
  cancellationType?: string;
}

export default function RefundedDataTable({ cancellationType }: RefundedDataTableProps) {
  const currentFeatureUIID = useCurrentFeatureUIID();
  const { getHomeLabel } = useI18n();
  const eligibilitiesData = useRefundStore((state) => state.eligibilitiesData);
  const retrieveOrderDetails = useGlobalStore((state) => state.retrieveOrderDetails);
  const orderResponse = retrieveOrderDetails?.response ?? retrieveOrderDetails;
  const isEligible: boolean = orderResponse?.eligibilities?.cancelAndRefund?.isEligible
  const paymentStatus = orderResponse?.paymentStatus;
  const normalizedPaymentStatus =
    typeof paymentStatus === "string" ? paymentStatus.toLowerCase() : null;
  const isPaymentPending = normalizedPaymentStatus === "pending";
  const isPaymentStatusNull = paymentStatus == null;
  const isLoadingRefundData = !eligibilitiesData;
  const allPassengerRefunds = mapRefundData();
  const refundableStatus = formatedText.refundable.toLowerCase();
  const refundedStatus = formatedText.refunded.toLowerCase();

  const isPositiveRefundStatus = (status?: string): boolean => {
    const normalizedStatus = status?.toLowerCase();
    return normalizedStatus === refundableStatus || normalizedStatus === refundedStatus;
  };

  const isRefundedStatus = (status?: string): boolean => {
    return status?.toLowerCase() === refundedStatus;
  };

  const getRefundStatusLabel = (status?: string): string => {
    const normalizedStatus = status?.toLowerCase();

    if (normalizedStatus === refundableStatus) {
      return formatedText.refundable;
    }

    if (normalizedStatus === refundedStatus) {
      return formatedText.refunded;
    }

    return formatedText.nonrefundable;
  };

  const passengerRefunds = cancellationType === 'ancillary-refund'
    ? allPassengerRefunds
        .map((entry) => ({
          ...entry,
          services: entry.services.filter(
            (s) => !s.serviceType?.toLowerCase().includes('ticket')
          ),
        }))
        .filter((entry) => entry.services.length > 0)
    : allPassengerRefunds;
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

  

  if ((isPaymentStatusNull || !isPaymentPending) && isLoadingRefundData && isEligible ) {
    return (
      <section className={styles.Emptycontainer}>
        <div className={styles.loadingState} role="status" aria-live="polite">
          <LoadingSpinner
            size="lg"
            text={getHomeLabel("loading_refund_data", "Loading refund data...")}
          />
        </div>
      </section>
    );
  }


  return (
    (!isPaymentPending && (isLoadingRefundData)) ? (
      <section className={styles.Emptycontainer}>
        <p className={styles.emptyState}>
          {getHomeLabel("payment_pending_for_this_order", "Payment is pending for this order")}
        </p>
      </section>
    ) : (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components.manageOrderRefundPassengerComposition}
      defaultVisible={true}
      defaultEnable={true}
    >
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={currentFeatureUIID}
        componentUI_ID={UI_KEY_Translation.components.manageOrderRefund}
        fieldUI_ID={UI_KEY_Translation.fields.manageOrderRefundPassengerComposition}
        defaultVisible={true}
        defaultEnable={true}
      >
        <section className={styles.container}>
      <h2 className={styles.title}>{getHomeLabel("passenger", "Passenger")}</h2>
      <div className={styles.cardsWrapper}>
        {passengerRefunds.map((passengerEntry) => {
          const summary = getPassengerSummary(passengerEntry);
          const passengerName = getPassengerDisplayName(
            passengerEntry.firstName,
            passengerEntry.lastName,
          );
          const passengerType = getPassengerTypeWithIndex(
            passengerEntry,
            passengerRefunds
          );

          return (
            <CollapsibleCard
              key={passengerEntry.passengerId}
              title={
                <div className={styles.cardTitleWrap}>
                  <span
                    className={styles.cardTitleMain}
                  >{`${passengerName} | ${passengerType}`}</span>
                  {/* <span className={styles.cardTitleSubheadline}> */}
                      <span className={styles.HeadPrimary}>
                        <span className={styles.paidAmountRow}>
                          <ChevronDown
                            size={14}
                            className={
                              openCards[passengerEntry.passengerId]
                                ? styles.paidAmountChevronOpen
                                : styles.paidAmountChevron
                            }
                          />
                          <span className={`${styles.Primary} ${styles.paidAmountPrimary}`}>
                            {getHomeLabel("paid_amount", "Paid Amount")}{" "}
                          </span>
                          <span className={styles.amtPrimary}>
                            {formatAmountWithCode(
                              summary.paidAmount,
                              summary.currencyCode
                            )}
                          </span>
                        <span className={styles.cancellationDot} aria-hidden="true" />
                        <span className={styles.Primary}>
                          {getHomeLabel("cancellation_fee", "Cancellation Fee")} {" "}
                        </span>
                        <span className={
                          summary.cancellationFee === 0
                            ? styles.amtSecondary
                            : styles.amtPrimary
                        }>
                          {formatAmountWithCode(
                            summary.cancellationFee,
                            summary.currencyCode
                          )}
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
                        isPositiveRefundStatus(summary.status)
                          ? styles.BlackText
                          : styles.redText
                      }
                    >
                      {isRefundedStatus(summary.status) ? <Icon variant="confirm" size="small" /> : null}{" "}
                      {getRefundStatusLabel(summary.status)}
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
              <div className={styles.tableContainer}>
              <table className={styles.table}>
                <colgroup>
                  <col className={styles.colAmount} />
                  <col className={styles.colAmount} />
                  <col className={styles.colAmount} />
                  <col className={styles.colAmount} />
                  <col className={styles.colServiceFare} />
                  <col className={styles.colAmount} />
                  <col className={styles.colStatus} />
                </colgroup>
                <thead>
                  <tr>
                    <th className={styles.tableFirstHeadCell} scope="col">
                      {getHomeLabel("documents", "Documents")}
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      {getHomeLabel("paid_amt", "Paid Amt")}
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      {getHomeLabel("used_amt", "Used Amt")}
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      {getHomeLabel("penalty", "Penalty")}
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      {getHomeLabel("non_refundable_amt", "Non-Refundable Amt")}
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      {getHomeLabel("refund_amt", "Refund Amt")}
                    </th>
                    <th className={styles.tableHeadCell} scope="col">
                      {getHomeLabel("status", "Status")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {passengerEntry.services.map((service, serviceIndex) => [
                    <tr
                      key={`${passengerEntry.passengerId}-${service.serviceTypeId}-${serviceIndex}`}
                    >
                      {/* Service/Fare: type + ID below */}
                      <td className={styles.tableFirstCell}>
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
                      <td className={`${styles.tableCell} ${styles.tableCellTopAlign}`}>
                        {/* <div className={styles.cellStack}> */}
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
                              <span className={styles.InfoIcon}><Icon variant="info" size="small" color="#B3B3B3" /></span>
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
                        {/* </div> */}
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
                            <span className={styles.InfoIcon}><Icon variant="info" size="small" color="#B3B3B3" /></span>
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
                            <span className={styles.InfoIcon}><Icon variant="info" size="small" color="#B3B3B3" /></span>
                          </AmountPopup>
                        </span>
                      </td>
                      {/* Non-Refundable Amount */}
                      <td className={`${styles.tableCell} ${styles.tableCellTopAlign}`}>
                        <span className={styles.cellPrimary}>
                          {service.hasNonRefundableAmount
                            ? formatAmountWithCode(
                                getAmountTotal(service.nonRefundableAmount),
                                service.currencycode
                              )
                            : formatAmountWithCode(
                                getAmountTotal({ baseFare: 0, taxes: [] }),
                                service.currencycode
                              )}
                          <AmountPopup
                            amount={service.nonRefundableAmount}
                            currencyCode={service.currencycode}
                            serviceType={service.serviceType}
                            serviceTypeId={service.serviceTypeId}
                            popupKey={`non-refundable-${passengerEntry.passengerId}-${serviceIndex}`}
                            activePopup={activePopup}
                            onToggle={togglePopup}
                            onClose={closePopup}
                          >
                            <span className={styles.InfoIcon}><Icon variant="info" size="small" color="#B3B3B3" /></span>
                          </AmountPopup>
                        </span>
                      </td>
                      {/* Refund Amount: amount + refund destination below */}
                      <td className={`${styles.tableCell} ${styles.tableCellTopAlign}`}>
                        <div className={styles.cellStack}>
                          <span className={styles.amtPrimary}>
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
                              <span className={styles.InfoIcon}><Icon variant="info" size="small" color="#B3B3B3" /></span>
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
                            isPositiveRefundStatus(service.status)
                              ? styles.greenText
                              : styles.redText
                          }
                        >
                          {isRefundedStatus(service.status) ? <Icon variant="confirm" size="small" /> : null}{" "}
                          {getRefundStatusLabel(service.status)}
                        </span>
                      </td>
                    </tr>,
                    serviceIndex !== passengerEntry.services.length - 1 ? (
                      <tr key={`${passengerEntry.passengerId}-${service.serviceTypeId}-${serviceIndex}-separator`}>
                        <td colSpan={7} className={styles.separatorCell}>
                          <div className={styles.Lineseparator} />
                        </td>
                      </tr>
                    ) : null,
                  ])}
                </tbody>
              </table>
              </div>
            </CollapsibleCard>
          );
        })}
      </div>
        </section>
      </ComponentVisibilityWrapper>
    </ComponentVisibilityWrapper>
  ));
}
