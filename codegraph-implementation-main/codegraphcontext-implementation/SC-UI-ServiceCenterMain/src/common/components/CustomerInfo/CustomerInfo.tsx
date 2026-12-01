"use client"

import { useStore } from "@/store"
import { PersonIcon } from "@/common/components/cart-component/custom-icons"
import { useSalesforceCustomer } from './useSalesforceCustomer'
import { maskFFN, maskPhone, maskEmail } from './utilities'
import * as styles from "./CustomerInfo.css"
import { Icon } from "@nevioservicecenter/design-system";
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import { useCurrentFeature, useCurrentFeatureUIID } from '@/common/utils/featureUtils';
import UI_KEY_Translation from '@/ui-key-translation.json';

export default function CustomerInfo() {
  const { user } = useStore()
  const { displayName, displayEmail, displayPhone, displayFFN } = useSalesforceCustomer()
  const currentFeature = useCurrentFeature();
  const currentFeatureUIID = useCurrentFeatureUIID();

  const customerInfo = (
    <aside aria-label="Customer information and call status" className={styles.container}>
      <div className={styles.dataGroup}>
        <div className={styles.data}>
          <div className={styles.callStatus}>
            <Icon variant="contactsproduct" size="large" color="black" />
            <span>Customer</span>
          </div>
          <span className={styles.verticalLine}>|</span>
          <span className={styles.userName}>{displayName ?? 'Name---'}</span>
        </div>
        <div className={styles.data}>
          <span className={styles.mutedText}>{displayFFN ? `FFN: ${maskFFN(displayFFN)}` : 'FFN---'}</span>
        </div>
        <div className={styles.data}>
          <span className={styles.mutedText}>{displayPhone ? `Ph: ${maskPhone(displayPhone)}` : 'Ph.No---'}</span>
        </div>
        <div className={styles.data}>
          <span className={styles.mutedText}>{displayEmail ? maskEmail(displayEmail) : 'Email---'}</span>
        </div>
      </div>
    </aside>
  )

  if (currentFeature !== 'manageOrder') {
    return customerInfo
  }

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={currentFeatureUIID}
      componentUI_ID={UI_KEY_Translation.components.manageOrder}
      defaultVisible={true}
      defaultEnable={true}
    >
      {customerInfo}
    </ComponentVisibilityWrapper>
  )
}
