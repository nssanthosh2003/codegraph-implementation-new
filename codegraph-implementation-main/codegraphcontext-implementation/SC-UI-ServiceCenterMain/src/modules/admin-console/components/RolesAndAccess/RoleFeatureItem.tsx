import React from "react";
import { Icon, Checkbox } from "@nevioservicecenter/design-system";
import { RoleFeature } from "../../utils/RolesAndAccess";
import { FeatureTreeItem } from "../../model/featureMapping/featureMapping";
import {
  mapBackendToFrontend,
  convertLegacyStatusToActionItem,
} from "../../utils/featureMapping";
import * as styles from "./RoleFeatureItem.css";
import { useI18n } from "@/common/contexts/i18n-context";

interface RoleFeatureItemProps {
  item: RoleFeature | FeatureTreeItem; // Support both types for compatibility
  onActionChange: (
    id: string,
    action: "show" | "disable",
    checked: boolean,
  ) => void;
  expandedItems: Set<string>;
  onExpandToggle: (id: string) => void;
  readonly?: boolean;
}

export function RoleFeatureItem({
  item,
  onActionChange,
  expandedItems,
  onExpandToggle,
  readonly = false,
}: RoleFeatureItemProps) {
  const hasChildren = item.children.length > 0;
  const isExpanded = expandedItems.has(item.id);
  const { getHomeLabel } = useI18n();

  // Determine if this is RoleFeature or FeatureTreeItem
  const isRoleFeature = "state" in item;
  const isFeatureTreeItem = "status" in item;

  // Calculate depth for indentation
  const depth = isRoleFeature
    ? (item as RoleFeature).depth
    : (item as FeatureTreeItem).depth || 0;
  const indentationStyle = {
    paddingLeft: `${9 + depth * 24}px`, // 16px base + hierarchy depth
  };

  // Get checkbox states
  let checkboxStates = { show: false, disable: false };

  if (isRoleFeature) {
    // For RoleFeature (Add New Role case)
    checkboxStates = (item as RoleFeature).state;
  } else if (isFeatureTreeItem) {
    // For FeatureTreeItem (Role Detail View case)
    const featureItem = item as FeatureTreeItem;
    const currentActionItem = convertLegacyStatusToActionItem(
      featureItem.status,
      featureItem.originalAction,
    );
    const fullStates = mapBackendToFrontend(
      currentActionItem,
      featureItem.type,
    );

    // Convert required to show (as per user requirement)
    checkboxStates = {
      show: fullStates.show || fullStates.required, // If required is true, mark show as true
      disable: fullStates.disable,
    };
  }

  const handleExpandClick = () => {
    if (hasChildren) {
      onExpandToggle(item.id);
    }
  };

  const handleCheckboxChange = (
    action: "show" | "disable",
    checked: boolean,
  ) => {
    if (!readonly) {
      onActionChange(item.id, action, checked);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.nameSection} style={indentationStyle}>
          {hasChildren ? (
            <button
              className={styles.expandButton}
              onClick={handleExpandClick}
              aria-label={isExpanded ? "Collapse" : "Expand"}
            >
              <span className={styles.expandIcon}>
                {isExpanded ? (
                  <Icon variant="keyboardarrowup" size="medium" width={26} height={26} color="#000000" />
                ) : (
                  <Icon variant="keyboardarrowdown" size="medium" width={26} height={26} color="#000000" />
                )}
              </span>
            </button>
          ) : (
            <div className={styles.expandPlaceholder} />
          )}

          <span className={styles.name}>{item.name}</span>
        </div>

        {/* Show Checkbox */}
        <div
          className={`${styles.checkboxSection}${readonly ? ` ${styles.checkboxReadonly}` : ""}`}
        >
          <Checkbox
            checked={checkboxStates.show}
            onChange={(checked) => handleCheckboxChange("show", checked)}
            disabled={readonly}
            aria-label={`Show ${item.name}`}
          />
        </div>

        {/* Disable Checkbox */}
        <div
          className={`${styles.checkboxSection}${readonly ? ` ${styles.checkboxReadonly}` : ""}`}
        >
          <div
            className={styles.checkboxTooltip}
            {...(!checkboxStates.show &&
              !readonly && {
                "data-tooltip": getHomeLabel(
                  "tooltip_check_show_to_disable",
                  "Select Show/Hide to enable this functionality.",
                ),
              })}
          >
            <Checkbox
              checked={checkboxStates.disable}
              onChange={(checked) => handleCheckboxChange("disable", checked)}
              disabled={readonly || !checkboxStates.show} // Disable checkbox requires show to be checked
              aria-label={`Disable ${item.name}`}
            />
          </div>
        </div>

        {/* No Required checkbox for RolesAndAccess - only 2 columns */}
      </div>
    </div>
  );
}
