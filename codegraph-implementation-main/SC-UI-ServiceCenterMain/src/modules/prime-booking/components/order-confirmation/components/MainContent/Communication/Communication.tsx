import React from 'react';
import { FilterDropdown, Toaster } from '@nevioservicecenter/design-system';
import * as styles from './communication.css';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { useIsManageOrderFlow } from '@/modules/prime-booking/components/ancillaries/hooks/useManageOrderFlow';

const Communication = () => {
  const isManageOrderFlow = useIsManageOrderFlow();
  return (
    <div className={styles.container}>
      {/* Left Panel */}
      <div className={styles.leftPanel}>
        {/* Document Type Header */}
        <div className={styles.docTypeTextRow}>
          <span className={styles.docTypeText}>Document Type</span>
        </div>

        {/* FilterDropdown */}
        <ComponentVisibilityWrapper
          type="component"
          featureUI_ID={isManageOrderFlow ? UI_KEY_Translation.features.manageOrder : UI_KEY_Translation.features.createOrder}
          componentUI_ID={isManageOrderFlow
            ? UI_KEY_Translation.components.manageOrderCommunicationDocumentType
            : UI_KEY_Translation.components.orderConfirmationCommunicationDocumentTypeDropdown}
          defaultVisible={true}
          defaultEnable={true}
        >
          <div className={styles.filterDropdownWrapper}>
            <FilterDropdown
              label=""
              options={[
                { label: 'E-Ticket', value: 'e-ticket' },
                { label: 'Service Receipt', value: 'service-receipt' }
              ]}
              value={['e-ticket', 'service-receipt']}
              onChange={() => {}}
              multiple={true}
              size="small"
            />
          </div>
        </ComponentVisibilityWrapper>

        {/* View By Radio Buttons */}
        <div className={styles.viewByRow}>
          <span className={styles.viewByLabelBold}>View By:</span>
          <label className={styles.radioOption}>
            <input type="radio" name="viewBy" defaultChecked className={styles.radioInput} />
            <span>Document</span>
          </label>
          <label className={styles.radioOption}>
            <input type="radio" name="viewBy" className={styles.radioInput} />
            <span>Passenger</span>
          </label>
        </div>

        {/* E-Tickets Section */}
        <div className={styles.documentGroup}>
          <div className={styles.groupHeader}>E-Tickets <span className={styles.groupCount}>(3 Documents)</span></div>
          
          <div className={styles.checkboxRow}>
            <input type="checkbox" className={styles.checkboxInput} />
            <span className={styles.checkboxLabel}>Select all (03)</span>
          </div>

          <div className={styles.checkboxRow}>
            <input type="checkbox" className={styles.checkboxInput} />
            <div className={styles.docDetails}>
              <div className={styles.docId}>1052550013148</div>
              <div className={styles.docPassenger}>Steeve Smith | ADT 1</div>
            </div>
          </div>

          <div className={styles.checkboxRow}>
            <input type="checkbox" className={styles.checkboxInput} />
            <div className={styles.docDetails}>
              <div className={styles.docId}>1052550013154</div>
              <div className={styles.docPassenger}>Jenny Smith | ADT 2</div>
            </div>
          </div>

          <div className={styles.checkboxRow}>
            <input type="checkbox" className={styles.checkboxInput} />
            <div className={styles.docDetails}>
              <div className={styles.docId}>1052550013158</div>
              <div className={styles.docPassenger}>Alan Smith | CHD 1</div>
            </div>
          </div>
        </div>

        {/* Service Receipt Section */}
        <div className={styles.documentGroup}>
          <div className={styles.groupHeader}>Service Receipt <span className={styles.groupCount}>(3 Documents)</span></div>
          
          <div className={styles.checkboxRow}>
            <input type="checkbox" className={styles.checkboxInput} />
            <span className={styles.checkboxLabel}>Select all (03)</span>
          </div>

          <div className={styles.checkboxRow}>
            <input type="checkbox" className={styles.checkboxInput} />
            <div className={styles.docDetails}>
              <div className={styles.docId}>1053550013148</div>
              <div className={styles.docPassenger}>Steeve Smith | ADT 1</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className={styles.rightPanel}>
        {/* Select Recipient Header */}
        <div className={styles.recipientHeader}>Select Recipient</div>

        {/* Info Toaster */}
        <div className={styles.toasterWrapper}>
          <Toaster
            variant="info"
            content="Only contact passengers included in this booking."
            showToaster={true}
            persistent={true}
            layout="inline"
            onClose={() => {}}
          />
        </div>

        {/* Recipients */}
        <div className={styles.recipientRow}>
          <input type="checkbox" className={styles.checkboxInput} />
          <div className={styles.recipientDetails}>
            <div className={styles.recipientName}>Steeve Smith</div>
            <div className={styles.recipientEmail}>Steeves12@gmail.com</div>
          </div>
        </div>

        <div className={styles.recipientRow}>
          <input type="checkbox" className={styles.checkboxInput} />
          <div className={styles.recipientDetails}>
            <div className={styles.recipientName}>Jenny Smith</div>
            <div className={styles.recipientEmail}>Steeves12@gmail.com</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Communication;
