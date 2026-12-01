import React from "react";
import { Icon, Checkbox } from "@nevioservicecenter/design-system";
import { FeatureItemProps } from "../../model/featureMapping/featureMapping";
import { TableMode } from "src/shared/services/appconfig/types";
import { ActionItem } from "src/shared/services/appconfig/api.models";
import {
  mapBackendToFrontend,
  getAvailableActions,
  getCheckboxDisabledStates,
  convertLegacyStatusToActionItem,
} from "../../utils/featureMapping";
import * as styles from "./FeatureItem.css";
import { useI18n } from "@/common/contexts/i18n-context";

interface ExtendedFeatureItemProps extends Omit<
  FeatureItemProps,
  "onStatusChange"
> {
  onActionChange: (
    id: string,
    action: "show" | "disable" | "required",
    checked: boolean,
  ) => void;
  mode?: TableMode;
}

export function FeatureItem({
  item,
  onActionChange,
  expandedItems,
  onExpandToggle,
  readonly = false,
  role,
  mode,
}: ExtendedFeatureItemProps) {
  const hasChildren = item.children.length > 0;
  const isExpanded = expandedItems.has(item.id);
  const isActionLocked = item.canMakeAction === false;
  const { getHomeLabel } = useI18n();
  const indentationStyle = {
    paddingLeft: `${9 + item.depth * 24}px`, // 16px base + hierarchy depth
  };

  const permissionLabel = item.permission
    ?.trim()
    .replace(/^\w/, (character) => character.toUpperCase());

  const lockTooltip = React.useMemo(() => {
    if (!isActionLocked) return undefined;
    return getHomeLabel(
      "tooltip_locked_permission",
      "The default set of permissions cannot be modified.",
    );
  }, [isActionLocked, getHomeLabel]);

  // Get available actions and states using new utilities (memoized for performance)
  const availableActions = React.useMemo(
    () => getAvailableActions(item.type),
    [item.type],
  );

  // Convert current status to ActionItem using original action from JSON (recalculated on item changes)
  const currentActionItem = React.useMemo(
    () => convertLegacyStatusToActionItem(item.status, item.originalAction),
    [item.status, item.originalAction],
  );

  const checkboxStates = React.useMemo(
    () => mapBackendToFrontend(currentActionItem, item.type),
    [currentActionItem, item.type],
  );

  const disabledStates = React.useMemo(
    () => getCheckboxDisabledStates(checkboxStates, item.type),
    [checkboxStates, item.type],
  );

  const handleExpandClick = () => {
    if (hasChildren) {
      onExpandToggle(item.id);
    }
  };

  const handleCheckboxChange = (
    action: "show" | "disable" | "required",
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

          <span
            className={
              isActionLocked || disabledStates.showDisabled
                ? `${styles.name} ${styles.disabledName}`
                : styles.name
            }
          >
            {item.name}
          </span>
          {permissionLabel && permissionLabel.toUpperCase() !== "DEFAULT" && (
            <span className={styles.permission}> ({permissionLabel})</span>
          )}
        </div>

        {/* Show Checkbox */}
        <div className={styles.checkboxSection}>
          {availableActions.show ? (
            <div
              className={styles.checkboxTooltip}
              {...((isActionLocked || disabledStates.showDisabled) && {
                "data-tooltip": isActionLocked ? lockTooltip : undefined,
              })}
            >
              <Checkbox
                checked={checkboxStates.show}
                onChange={(checked) => handleCheckboxChange("show", checked)}
                disabled={
                  readonly || isActionLocked || disabledStates.showDisabled
                }
                aria-label={`Show ${item.name}`}
              />
            </div>
          ) : (
            <div className={styles.checkboxPlaceholder} />
          )}
        </div>

        {/* Disable Checkbox */}
        <div className={styles.checkboxSection}>
          {availableActions.disable ? (
            <div
              className={styles.checkboxTooltip}
              {...((isActionLocked || disabledStates.disableDisabled) && {
                "data-tooltip": isActionLocked
                  ? lockTooltip
                  : getHomeLabel(
                      "tooltip_check_show_to_disable",
                      "Select Show/Hide to enable this functionality.",
                    ),
              })}
            >
              <Checkbox
                checked={checkboxStates.disable}
                onChange={(checked) => handleCheckboxChange("disable", checked)}
                disabled={
                  readonly || isActionLocked || disabledStates.disableDisabled
                }
                aria-label={`Disable ${item.name}`}
              />
            </div>
          ) : (
            <div className={styles.checkboxPlaceholder} />
          )}
        </div>

        {/* Required Checkbox */}
        <div className={styles.checkboxSection}>
          {availableActions.required ? (
            <div
              className={styles.checkboxTooltip}
              {...((isActionLocked || disabledStates.requiredDisabled) && {
                "data-tooltip": isActionLocked
                  ? lockTooltip
                  : getHomeLabel(
                      "tooltip_check_show_uncheck_disable_for_required",
                      "Select Show/Hide and Disable/Enable to enable this functionality.",
                    ),
              })}
            >
              <Checkbox
                checked={checkboxStates.required}
                onChange={(checked) =>
                  handleCheckboxChange("required", checked)
                }
                disabled={
                  readonly || isActionLocked || disabledStates.requiredDisabled
                }
                aria-label={`Required ${item.name}`}
              />
            </div>
          ) : (
            <div className={styles.checkboxPlaceholder} />
          )}
        </div>
      </div>
    </div>
  );
}
