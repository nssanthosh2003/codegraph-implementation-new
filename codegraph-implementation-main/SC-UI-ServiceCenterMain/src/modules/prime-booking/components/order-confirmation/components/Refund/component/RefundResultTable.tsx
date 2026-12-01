'use client'

import { useState } from 'react'

import { Icon } from '@nevioservicecenter/design-system'
import { ChevronDown } from 'lucide-react'

import { useGlobalStore } from '@/common/store/store/globalStore'
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper'
import UI_KEY_Translation from '@/ui-key-translation.json'
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow'

import { formatedText } from '../constantvalues'
import { useRefundStore } from '../store/RefundStore'
import type { RefundResponseData } from '../types/refundResult.type'
import {
  formatAmountWithCode,
  getPassengerDisplayName,
  getRefundStatusLabel,
} from '../utils/refundTableUtils'
import { mapRefundResponse } from '../utils/refundResponseMapper'
import CollapsibleCard from './collabsiblecard'
import * as resultStyles from './RefundResultTable.css'
import * as styles from './RefundedDataTable.css'

interface RefundResultTableProps {
  refundData?: RefundResponseData
}

export default function RefundResultTable({
  refundData,
}: RefundResultTableProps) {
  const isManageOrderFlow = useIsManageOrderFlow()
  const permissionFeatureUIID = isManageOrderFlow
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder
  const storedRefundResponse = useRefundStore((state) => state.refundResponse)
  const retrieveOrderDetails = useGlobalStore((state) => state.retrieveOrderDetails)
  const [openCards, setOpenCards] = useState<Record<string, boolean>>({})
  const orderResponse = retrieveOrderDetails?.response ?? retrieveOrderDetails
  const passengers = orderResponse?.passengers ?? []
  const refundResponse = refundData ?? storedRefundResponse
  const refundPassengers = refundResponse
    ? mapRefundResponse(refundResponse, passengers)
    : []

  const togglePassengerCard = (passengerId: string): void => {
    setOpenCards((previous) => ({
      ...previous,
      [passengerId]: !previous[passengerId],
    }))
  }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={permissionFeatureUIID}
      componentUI_ID={isManageOrderFlow
        ? UI_KEY_Translation.components.manageOrderRefundPassengerComposition
        : UI_KEY_Translation.components.orderConfirmationRefundPassengerComposition}
      defaultVisible={true}
      defaultEnable={true}
    >
      <ComponentVisibilityWrapper
        type="field"
        featureUI_ID={permissionFeatureUIID}
        componentUI_ID={isManageOrderFlow
          ? UI_KEY_Translation.components.manageOrderRefund
          : UI_KEY_Translation.components.orderConfirmationRefundPassengerComposition}
        fieldUI_ID={isManageOrderFlow
          ? UI_KEY_Translation.fields.manageOrderRefundPassengerComposition
          : UI_KEY_Translation.fields.orderConfirmationRefundPassengerComposition}
        defaultVisible={true}
        defaultEnable={true}
      >
        <section className={styles.container}>
      <h2 className={styles.title}>Passenger Composition</h2>
      <div className={styles.cardsWrapper}>
        {refundPassengers.map((passenger, index) => {
          const passengerName = getPassengerDisplayName(
            passenger.firstName,
            passenger.lastName
          )
          const isOpen = openCards[passenger.id] ?? index === 0
          const passengerTitle = passenger.passengerType
            ? `${passengerName} | ${passenger.passengerType} ${index + 1}`
            : passengerName

          return (
            <CollapsibleCard
              key={passenger.id}
              title={
                <div className={styles.cardTitleWrap}>
                  <span className={resultStyles.passengerHeader}>
                    <ChevronDown
                      size={14}
                      className={isOpen ? styles.paidAmountChevronOpen : styles.paidAmountChevron}
                    />
                    <span className={styles.cardTitleMain}>{passengerTitle}</span>
                  </span>
                </div>
              }
              isOpen={isOpen}
              onToggle={() => togglePassengerCard(passenger.id)}
              isOrderConfirmation={false}
              isPassengerDetails={true}
            >
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <colgroup>
                    <col className={resultStyles.colDocument} />
                    <col className={resultStyles.colAmount} />
                    <col className={resultStyles.colStatus} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th className={styles.tableFirstHeadCell} scope="col">Documents</th>
                      <th className={styles.tableHeadCell} scope="col">Amount Paid</th>
                      <th className={styles.tableHeadCell} scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {passenger.documents.map((document, documentIndex) => [
                      <tr key={`${passenger.id}-${document.id}`}>
                        <td className={styles.tableFirstCell}>
                          <div className={styles.cellStack}>
                            <span className={styles.cellPrimary}>
                              {document.type.toLowerCase().includes('ticket')
                                ? formatedText.eticket
                                : document.type}
                            </span>
                            <span className={styles.cellSecondary}>{document.id}</span>
                          </div>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellPrimary}>
                            {formatAmountWithCode(document.amountPaid, document.currencyCode)}
                          </span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={document.status.toLowerCase() === 'refunded' ? styles.greenText : styles.redText}>
                            {document.status.toLowerCase() === 'refunded' ? <Icon variant="confirm" size="small" /> : null}{' '}
                            {getRefundStatusLabel(document.status)}
                          </span>
                        </td>
                      </tr>,
                      documentIndex !== passenger.documents.length - 1 ? (
                        <tr key={`${passenger.id}-${document.id}-separator`}>
                          <td colSpan={3} className={styles.separatorCell}>
                            <div className={styles.Lineseparator} />
                          </td>
                        </tr>
                      ) : null,
                    ])}
                  </tbody>
                </table>
              </div>
            </CollapsibleCard>
          )
        })}
      </div>
        </section>
      </ComponentVisibilityWrapper>
    </ComponentVisibilityWrapper>
  )
}