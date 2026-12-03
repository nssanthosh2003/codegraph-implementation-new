"use client";

import React from "react";
import { Button, SearchInput, Icon } from "@nevioservicecenter/design-system";
import { useFeatureMapping } from "../../hooks/featureMapping/useFeatureMapping";
import { ConfirmDialog } from "../RolesAndAccess/ConfirmDialog";
import { FeatureTreeItem } from "../../model/featureMapping/featureMapping";
import {
  TableMode,
  TableConfiguration,
} from "src/shared/services/appconfig/types";
import { ActionItem } from "src/shared/services/appconfig/api.models";
import {
  TABLE_CONFIGURATIONS,
  mapBackendToFrontend,
  mapFrontendToBackend,
  handleStateChange,
  convertLegacyStatusToActionItem,
  convertActionItemToLegacyStatus,
} from "../../utils/featureMapping";
import { FeatureGroup } from "./FeatureGroup";
import * as styles from "./FeatureMapping.css";
import { useI18n } from "@/common/contexts/i18n-context";

interface FeatureMappingProps {
  airlinecode: string;
  roleCode?: string; // Add optional role code for role-specific mappings
  mode?: TableMode; // NEW: Table mode for different configurations
  customConfig?: Partial<TableConfiguration>; // NEW: Override default config
}

// Helper function to check for changes in feature status states
function checkForChanges(
  original: FeatureTreeItem[],
  current: FeatureTreeItem[],
): boolean {
  const compareItems = (
    origItems: FeatureTreeItem[],
    currItems: FeatureTreeItem[],
  ): boolean => {
    if (origItems.length !== currItems.length) return true;

    for (let i = 0; i < origItems.length; i++) {
      const origItem = origItems[i];
      const currItem = currItems.find((item) => item.id === origItem.id);

      if (!currItem) return true;
      if (origItem.status !== currItem.status) return true;

      // Recursively check children
      if (compareItems(origItem.children, currItem.children)) return true;
    }

    return false;
  };

  return compareItems(original, current);
}

export default function FeatureMapping({
  airlinecode,
  roleCode,
  mode = "feature-mapping",
  customConfig,
}: FeatureMappingProps) {
  const [isExpandMode, setIsExpandMode] = React.useState(true);
  const { getHomeLabel } = useI18n();

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = React.useState<{
    isOpen: boolean
    message: string
    confirmLabel: string
    onConfirm: () => void
  }>({
    isOpen: false,
    message: '',
    confirmLabel: 'Save',
    onConfirm: () => {},
  })

  const closeConfirmDialog = () => setConfirmDialog(prev => ({ ...prev, isOpen: false }))
  const openConfirmDialog = (message: string, confirmLabel: string, onConfirm: () => void) => {
    setConfirmDialog({ isOpen: true, message, confirmLabel, onConfirm })
  }

  // Get table configuration based on mode
  const tableConfig: TableConfiguration = {
    ...TABLE_CONFIGURATIONS[mode],
    ...customConfig,
  };

  const {
    features,
    filteredFeatures,
    searchQuery,
    expandedItems,
    isLoading,
    error,
    hasUnsavedChanges,
    isSaving,
    setSearchQuery,
    toggleFeatureByAction,
    saveChanges,
    toggleExpanded,
    refetch,
  } = useFeatureMapping({ roleCode });

  // Handle complex feature action change (show, disable, required)
  const handleActionChange = (
    id: string,
    action: "show" | "disable" | "required",
    checked: boolean,
  ) => {
    // Find the feature item
    const findFeatureById = (
      items: FeatureTreeItem[],
      targetId: string,
    ): FeatureTreeItem | null => {
      for (const item of items) {
        if (item.id === targetId) return item;
        const found = findFeatureById(item.children, targetId);
        if (found) return found;
      }
      return null;
    };

    const featureItem = findFeatureById(features, id);
    if (!featureItem) return;

    // Get current checkbox states from legacy status and original action
    const currentActionItem = convertLegacyStatusToActionItem(
      featureItem.status,
      featureItem.originalAction,
    );
    const currentStates = mapBackendToFrontend(
      currentActionItem,
      featureItem.type,
    );

    // Apply state change with automatic adjustments
    const newStates = handleStateChange(
      currentStates,
      action,
      checked,
      featureItem.type,
    );

    // Convert back to ActionItem and update the feature
    const newActionItem = mapFrontendToBackend(newStates, featureItem.type);

    // Update the feature with new ActionItem
    toggleFeatureByAction(id, newActionItem, featureItem.children.length > 0);
  };

  // Handle save changes
  const handleSaveChanges = async () => {
    openConfirmDialog(
      'Are you sure you want to save the feature mapping changes? This will apply to all relevant configurations.',
      'Save',
      async () => {
        closeConfirmDialog()
        try {
          await saveChanges();
        } catch (error) {
          // Error handling - could be replaced with proper error reporting
        }
      }
    )
  };

  // Update expand mode based on actual expanded state
  React.useEffect(() => {
    if (filteredFeatures.length === 0) return;

    const expandableFeatures = filteredFeatures.filter(
      (feature) => feature.children.length > 0,
    );
    if (expandableFeatures.length === 0) {
      setIsExpandMode(true);
      return;
    }

    const expandedCount = expandableFeatures.filter((feature) =>
      expandedItems.has(feature.id),
    ).length;
    const expansionRatio = expandedCount / expandableFeatures.length;

    // If more than half are expanded, show collapse mode
    setIsExpandMode(expansionRatio < 0.5);
  }, [expandedItems, filteredFeatures]);

  const handleToggleAll = () => {
    const expandableFeatures = filteredFeatures.filter(
      (feature) => feature.children.length > 0,
    );

    if (isExpandMode) {
      // Expand all - add all expandable feature IDs to expanded set
      expandableFeatures.forEach((feature) => {
        if (!expandedItems.has(feature.id)) {
          toggleExpanded(feature.id);
        }
      });
    } else {
      // Collapse all - remove all expanded items
      expandableFeatures.forEach((feature) => {
        if (expandedItems.has(feature.id)) {
          toggleExpanded(feature.id);
        }
      });
    }
  };

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorState}>
          <p className={styles.errorText}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        onConfirm={confirmDialog.onConfirm}
        onCancel={closeConfirmDialog}
      />
      {/* Header Section */}
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h1 className={styles.title}>{tableConfig.title}</h1>
          <p className={styles.featuresCount}>
            {filteredFeatures.length} Features
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button
            variant="primary"
            size="medium"
            loading={isSaving}
            onClick={handleSaveChanges}
            disabled={!hasUnsavedChanges || isSaving}
            width="120px"
            height="32px"
          >
            Save Changes
          </Button>
        </div>
      </div>

      {/* Search Section */}
      <div className={styles.searchSection}>
        <div className={styles.searchInput}>
          <SearchInput
            onChange={setSearchQuery}
            placeholder="Search feature name"
            searchIcon
            iconSize="large"
            width="100%"
          />
        </div>
      </div>

      {/* Table Header */}
      <div className={styles.tableHeader}>
        {tableConfig.showExpandToggle && (
          <div className={styles.enableHeader}>
            <div className={styles.headerIcon} onClick={handleToggleAll}>
              <Icon
                variant={isExpandMode ? "expand" : "collapse"}
                size="medium"
                width={16}
                height={16}
              />
            </div>
          </div>
        )}
        <div className={styles.featureNameHeader}>
          <span className={styles.headerText}>Feature Name  <span className={styles.permission}>(PERMISSION)</span></span>
        </div>
        {/* New 3-column layout */}
        <div className={styles.actionColumnHeader}>
          <span className={styles.headerText}>Show/Hide</span>
          <div className={styles.infoIcon} data-tooltip={getHomeLabel('tooltip_show_hide', 'Select to display items; clear to hide them')}>
            <Icon variant="info" size="small" />
          </div>
        </div>
        <div className={styles.actionColumnHeader}>
          <span className={styles.headerText}>Disable/Enable</span>
          <div className={styles.infoIcon} data-tooltip={getHomeLabel('tooltip_disable_enable', 'Select to restrict editing of fields; clear to allow editing')}>
            <Icon variant="info" size="small" />
          </div>
        </div>
        <div className={styles.actionColumnHeader}>
          <span className={styles.headerText}>Required/Optional</span>
          <div
            className={styles.infoIcon}
            data-tooltip={getHomeLabel(
              "tooltip_required_optional",
              "Select to make items mandatory; clear to keep them optional",
            )}
          >
            <Icon variant="info" size="small" />
          </div>
        </div>
      </div>

      {/* Features List */}
      <div className={styles.featuresContainer}>
        {isLoading ? (
          <div className={styles.loadingState}>
            <p>Loading features...</p>
          </div>
        ) : filteredFeatures.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>
              {searchQuery
                ? "No features found matching your search."
                : "No features available."}
            </p>
          </div>
        ) : (
          filteredFeatures.map((feature) => (
            <FeatureGroup
              key={feature.id}
              feature={feature}
              onActionChange={handleActionChange}
              expandedItems={expandedItems}
              onExpandToggle={toggleExpanded}
              readonly={isSaving}
              role={roleCode}
              mode={tableConfig.mode}
            />
          ))
        )}
      </div>
    </div>
  );
}
