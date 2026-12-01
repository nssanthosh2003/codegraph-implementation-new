"use client";
import { Button, Icon } from "@nevioservicecenter/design-system";
import * as styles from "../Ancillary.css";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { ComponentVisibilityWrapper } from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper";
import { manageOrderUiIds } from "./manageOrderUiIds";

interface ManageOrderArdScreenProps {
  orderId?: string | null;
  featureUIID: string;
  isManageOrderFlow: boolean;
}

// Shown instead of the services screen when services must be added in ARD Web.
export default function ManageOrderArdScreen({
  orderId,
  featureUIID,
  isManageOrderFlow,
}: ManageOrderArdScreenProps) {
  return (
    <div className={styles.pssContainer}>
      <Icon variant="opennew" color="#0C66E1" width={24} height={24} />
      <div className={styles.pssHeading}>Add Services in ARD Web</div>
      <div className={styles.pssDescription}>
        Services cannot be added through the Service Centre UI because seats have already been
        selected for this trip. Please use the button below to add services via ARD Web.
      </div>
      <div className={styles.pssButton}>
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={featureUIID}
          // renderImmediately can be true outside the ManageOrder step, so the fallback ID is kept.
          componentUI_ID={
            isManageOrderFlow
              ? manageOrderUiIds.addServicesInArdWeb
              : UI_KEY_Translation.components.addServicesBtn
          }
          defaultVisible={true}
          defaultEnable={true}
        >
          <Button
            variant="primary"
            size="medium"
            onClick={() => {
              const ardUrl = `${process.env.NEXT_PUBLIC_ARD_BASE_URL}?SITE=${process.env.NEXT_PUBLIC_ARD_SITE}&LANGUAGE=${process.env.NEXT_PUBLIC_LANGUAGE}&MARKETS=${process.env.NEXT_PUBLIC_MARKETS}&action=${process.env.NEXT_PUBLIC_ACTION}&TO_MODULE=${process.env.NEXT_PUBLIC_TO_MODULE}&REC_LOC=${orderId}`;
              window.open(ardUrl, "_blank", "noopener,noreferrer");
            }}
          >
            Add Service
          </Button>
        </ComponentVisibilityWrapper>
      </div>
    </div>
  );
}
