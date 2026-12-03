"use client"

import { CloseWhiteIcon } from "@/common/components/cart-component/custom-icons"
import { useState } from "react"
import { useGlobalStore } from "@/common/store/globalStore"
import { useI18n } from "@/common/contexts/i18n-context"
import PermissionGuard from "../../lib/PermissionGuard"
import ComponentVisibilityWrapper from "@/modules/prime-booking/components/visibility-wrapper/ComponentVisibilityWrapper"
import { Card } from "@nevioservicecenter/design-system"
import * as styles from "./Smartpad.css"
import UI_KEY_Translation from "@/ui-key-translation.json"

export default function SmartpadPanel() {
  const [note, setNote] = useState("")
  const { setSmartpadOpen, isRecommendationOpen } = useGlobalStore()
  const {getHomeLabel} =useI18n();

  return (
    <ComponentVisibilityWrapper
      type="component"
      featureUI_ID={UI_KEY_Translation.features["smartPad"]}
      componentUI_ID={UI_KEY_Translation.components["smartPadSection"]}
      defaultVisible={true}  
      defaultEnable={true}
    >
      {/* <PermissionGuard permission="Smartpad"> */}
      <Card 
          variant="headerCard" 
          header="Smartpad" 
          onClose={()=>setSmartpadOpen(false)}
      >
            <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={getHomeLabel("start_typing", 'Start typing')}
                className={styles.textArea}
                data-testid="smartpad-input"
            />
        </Card>
      {/* </PermissionGuard> */}
    </ComponentVisibilityWrapper>
  )
}
