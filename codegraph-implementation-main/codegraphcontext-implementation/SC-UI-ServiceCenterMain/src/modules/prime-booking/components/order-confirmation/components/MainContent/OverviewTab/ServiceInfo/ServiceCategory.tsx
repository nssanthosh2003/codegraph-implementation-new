import React from 'react';
import { Icon } from '@nevioservicecenter/design-system';
import { getStatusDisplay } from './serviceInfoUtils';
import type { ServiceData } from './serviceInfoUtils';
import * as styles from './ServiceInfo.css';
import { ComponentVisibilityWrapper } from '@/modules/prime-booking/components/visibility-wrapper';
import UI_KEY_Translation from '@/ui-key-translation.json';
import { useFieldPermission } from '@/shared/hooks/useFieldPermission';
import { useGlobalStore } from '@/common/store/globalStore';

export interface ServiceCategoryProps {
  title: string;
  iconVariant: string;
  services: ServiceData[];
  addActionLabel: string;
  currencyCode: string;
  locale: string;
  onAddClick?: () => void;
  isAddDisabled?: boolean;
  isManageOrderFlow?: boolean;
}

export const ServiceCategory: React.FC<ServiceCategoryProps> = ({
  title,
  iconVariant,
  services,
  addActionLabel,
  onAddClick,
  isAddDisabled = false,
  isManageOrderFlow = false,
}) => {
  const isFieldPermissionsLoaded = useGlobalStore((state) => state.isFieldPermissionsLoaded);
  const permissionFeatureUIID = isManageOrderFlow
    ? UI_KEY_Translation.features.manageOrder
    : UI_KEY_Translation.features.createOrder;
  const addActionComponent = isManageOrderFlow
    ? addActionLabel === 'Bags'
      ? UI_KEY_Translation.components.manageOrderOverviewAddBaggageButton
      : addActionLabel === 'Meals'
        ? UI_KEY_Translation.components.manageOrderOverviewAddMealButton
        : UI_KEY_Translation.components.manageOrderOverviewAddServiceButton
    : addActionLabel === 'Bags'
      ? UI_KEY_Translation.components.orderConfirmationOverviewAddBaggageButton 
      : addActionLabel === 'Meals'
        ? UI_KEY_Translation.components.orderConfirmationOverviewAddMealButton
        : UI_KEY_Translation.components.orderConfirmationOverviewAddServiceButton;
  const addActionPermission = useFieldPermission(addActionComponent);
  const isActionDisabled = !isFieldPermissionsLoaded
    || isAddDisabled
    || addActionPermission.action === 'disable';
  const handleAddClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (isActionDisabled) {
      return;
    }
    onAddClick?.();
  };

  return (
    <div className={styles.categorySection}>
      <div className={styles.categoryHeader}>
        <span className={styles.categoryTitle}>{title}</span>
        {addActionPermission.isVisible && (
          <ComponentVisibilityWrapper
            type="component"
            featureUI_ID={permissionFeatureUIID}
            componentUI_ID={addActionComponent}
            defaultVisible={true}
            defaultEnable={false}
          >
            <a
              href="#"
              className={isActionDisabled ? styles.addLinkDisabled : styles.addLink}
              onClick={handleAddClick}
              aria-disabled={isActionDisabled}
              tabIndex={isActionDisabled ? -1 : 0}
            >
              <Icon variant="plus" color="#0C66E1" size="small" />
              {addActionLabel}
            </a>
          </ComponentVisibilityWrapper>
        )}
      </div>
      <div className={styles.categoryContent}>
        {services.length > 0 ? (
          <div className={styles.serviceItemsWrapper}>
            {services.map((service: ServiceData, index: number) => {
              const statusInfo = getStatusDisplay(service);
              return (
                <div key={index} className={styles.serviceItem}>
                  <div className={styles.serviceInfo}>
                    <Icon variant={iconVariant as any} />
                    <div className={styles.serviceDetails}>
                      <span className={styles.serviceDescription}>
                        {service.count }x {service.serviceName || service.name}
                      </span>
                      <span className={
                        statusInfo.isPending
                          ? styles.serviceStatusPending
                          : statusInfo.isPaid
                            ? styles.serviceStatusPaid
                            : statusInfo.isIncluded
                              ? styles.serviceStatusIncluded
                              : statusInfo.isConfirmed
                                ? styles.serviceStatusConfirmed
                                : styles.unpaidService
                      }>
                        • {statusInfo.text}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={styles.serviceItem}>
            <div className={styles.serviceInfo}>
              <Icon variant={iconVariant as any} />
              <span className={styles.noSeatText}>No {title} Selected</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
