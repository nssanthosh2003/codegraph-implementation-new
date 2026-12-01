"use client";
import React, { useState, useCallback } from "react";
import { Button, SearchInput, Icon } from "@nevioservicecenter/design-system";
import { useFeatureMapping } from "../../hooks/featureMapping/useFeatureMapping";
import { RoleFeatureGroup } from "./RoleFeatureGroup";
import { ConfirmDialog } from "./ConfirmDialog";
import {
  rolesAccessTableConfig,
  mapBackendToFrontend,
  mapFrontendToBackend,
  handleStateChange,
  convertLegacyStatusToActionItem,
  convertActionItemToLegacyStatus,
} from "../../utils/featureMapping";
import { capitalizeRoleName } from "../../utils/RolesAndAccess";
import { FeatureTreeItem } from "../../model/featureMapping/featureMapping";
import { toast } from "react-toastify";
import * as styles from "./RoleDetailView.css";
import { useI18n } from "@/common/contexts/i18n-context";

interface RoleDetailViewProps {
  roleId: string;
  roleName: string;
  roleDescription?: string;
  airlinecode?: string;
  isDefaultRole?: boolean;
  onBack: () => void;
}

export default function RoleDetailView({
  roleId,
  roleName,
  roleDescription,
  airlinecode = "DEFAULT",
  isDefaultRole = false,
  onBack,
}: RoleDetailViewProps) {
  const [isExpandMode, setIsExpandMode] = useState(true);
  const { getHomeLabel } = useI18n();

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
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

  // Use the proper FeatureMapping hook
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
    toggleFeature,
    toggleFeatureByAction,
    saveChanges,
    toggleExpanded,
    refetch,
  } = useFeatureMapping({
    roleCode: roleName, // Use roleName as the roleCode
    airlinecode: airlinecode, // Pass airlinecode for proper filtering
  });

  // Force fresh data fetch when role changes
  React.useEffect(() => {
    if (roleName) {
      refetch();
    }
  }, [roleName, airlinecode, refetch]);

  // Handle feature action change for RolesAndAccess (Show/Disable only)
  const handleActionChange = (
    id: string,
    action: "show" | "disable",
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
    if (!featureItem) {
      return;
    }

    // Get current checkbox states from legacy status and original action
    // Note: Backend "required" will be converted to "show" since we don't have Required column
    const currentActionItem = convertLegacyStatusToActionItem(
      featureItem.status,
      featureItem.originalAction,
    );
    const currentStates = mapBackendToFrontend(
      currentActionItem,
      featureItem.type,
    );

    // Apply state change with automatic adjustments for 2-column layout
    const newStates = handleStateChange(
      currentStates,
      action,
      checked,
      featureItem.type,
    );

    // Convert back to ActionItem (backend will not receive required since we don't have that column)
    const newActionItem = mapFrontendToBackend(newStates, featureItem.type);

    // Apply the change using toggleFeatureByAction
    toggleFeatureByAction(id, newActionItem, featureItem.children.length > 0);
  };

  const handleSaveChanges = async () => {
    openConfirmDialog(
      `Are you sure you want to save the changes to the role "${capitalizeRoleName(roleName)}"?`,
      'Save',
      async () => {
        closeConfirmDialog()
        try {
          await saveChanges();
          toast.success("Changes saved successfully!");
          // Force Apollo cache refresh by refetching after successful save
          setTimeout(async () => {
            await refetch();
          }, 1000); // Wait 1 second to ensure backend is updated
        } catch (error) {
          toast.error("Failed to save changes. Please try again.");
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

    setIsExpandMode(expansionRatio < 0.5);
  }, [expandedItems, filteredFeatures]);

  const handleToggleAll = () => {
    const expandableFeatures = filteredFeatures.filter(
      (feature) => feature.children.length > 0,
    );

    if (isExpandMode) {
      // Expand all
      expandableFeatures.forEach((feature) => {
        if (!expandedItems.has(feature.id)) {
          toggleExpanded(feature.id);
        }
      });
    } else {
      // Collapse all
      expandableFeatures.forEach((feature) => {
        if (expandedItems.has(feature.id)) {
          toggleExpanded(feature.id);
        }
      });
    }
  };

  return (
    <div className={styles.container}>
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        onConfirm={confirmDialog.onConfirm}
        onCancel={closeConfirmDialog}
      />
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <div className={styles.titleRow}>
            <button className={styles.backButton} onClick={onBack}>
              <Icon variant="leftarrow" size="small" color="#000000" width={16} height={16} />
            </button>
            <h1 className={styles.title}>{capitalizeRoleName(roleName)}</h1>
          </div>
          {roleDescription && (
            <p className={styles.description}>{roleDescription}</p>
          )}
        </div>
        <div className={styles.headerActions}>
          {!isDefaultRole && (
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
          )}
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
            width="100%" // Add full width prop like in feature mapping
          />
        </div>
      </div>

      {/* Feature Mapping Table */}
      {/* Table Section - Using FeatureMapping Structure */}
      <div className={styles.tableSection}>
        {/* Table Header */}
        <div className={styles.tableHeader}>
          {rolesAccessTableConfig.showExpandToggle && (
            <div className={styles.enableHeader}>
              <div className={styles.headerIcon} onClick={handleToggleAll}>
                <Icon
                  variant={
                    isExpandMode ? "expand" : "collapse"
                  }
                  size="medium"
                  width={16}
                  height={16}
                />
              </div>
            </div>
          )}
          <div className={styles.featureNameHeader}>
            <span className={styles.headerText}>Feature Name</span>
          </div>
          {/* RolesAndAccess: 2-column layout (Show/Disable only) */}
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
        </div>

        {/* Features List */}
        <div className={styles.featuresContainer}>
          {isLoading ? (
            <div className={styles.loadingState}>
              <p>Loading features...</p>
            </div>
          ) : error ? (
            <div className={styles.errorState}>
              <p>Error loading features: {error}</p>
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
              <RoleFeatureGroup
                key={feature.id}
                feature={feature}
                onActionChange={handleActionChange}
                expandedItems={expandedItems}
                onExpandToggle={toggleExpanded}
                readonly={isDefaultRole || isSaving}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
