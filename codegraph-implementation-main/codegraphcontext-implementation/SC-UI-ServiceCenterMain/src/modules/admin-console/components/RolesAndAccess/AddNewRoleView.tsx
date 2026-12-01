/**
 * AddNewRoleView component - Separate component for Add New Role functionality
 * Following coding standards: Components should be under 300 lines
 */

import React from "react";
import {
  Button,
  SearchInput,
  InputField,
  Icon,
} from "@nevioservicecenter/design-system";
import { RoleFeatureGroup } from "./RoleFeatureGroup";
import { isSaveButtonEnabled } from "../../utils/RolesAndAccess";
import {
  handleSaveNewRole,
  handleCopyFromRoleChange,
} from "../../utils/RolesAndAccess/handlers";
import * as styles from "./RolesAndAccess.css";
import { useI18n } from "@/common/contexts/i18n-context";

interface AddNewRoleViewProps {
  // Form state
  roleName: string;
  setRoleName: (name: string) => void;
  roleDescription: string;
  setRoleDescription: (desc: string) => void;
  copyFromRole: string;
  setCopyFromRole: (role: string) => void;

  // Navigation
  setShowAddNewRole: (show: boolean) => void;

  // Feature data and handlers
  addRoleFeatures: any[];
  availableRoles: any[];
  addRoleIsLoading: boolean;
  addRoleError: any;
  addRoleSearchQuery: string;
  addRoleExpandedItems: Set<string>;
  setAddRoleSearchQuery: (query: string) => void;
  handleAddRoleActionChange: (
    id: string,
    action: "show" | "disable",
    checked: boolean,
  ) => void;
  addRoleToggleExpanded: (id: string) => void;

  // Save functionality
  addRoleSaveNewRole: (params: any) => Promise<any>;
  addRoleSaveLoading: boolean;
  addRoleSwitchToRole: (roleId: string) => void;
  addRoleSwitchToDefault: () => void;

  // Expand mode
  isExpandMode: boolean;
  setIsExpandMode: (mode: boolean) => void;

  // Refetch function
  refetch: () => void;
}

export function AddNewRoleView({
  roleName,
  setRoleName,
  roleDescription,
  setRoleDescription,
  copyFromRole,
  setCopyFromRole,
  setShowAddNewRole,
  addRoleFeatures,
  availableRoles,
  addRoleIsLoading,
  addRoleError,
  addRoleSearchQuery,
  addRoleExpandedItems,
  setAddRoleSearchQuery,
  handleAddRoleActionChange,
  addRoleToggleExpanded,
  addRoleSaveNewRole,
  addRoleSaveLoading,
  addRoleSwitchToRole,
  addRoleSwitchToDefault,
  isExpandMode,
  setIsExpandMode,
  refetch,
}: AddNewRoleViewProps) {
  const { getHomeLabel } = useI18n();

  const onSaveNewRole = async () => {
    await handleSaveNewRole(
      roleName,
      roleDescription,
      copyFromRole,
      addRoleSaveNewRole,
      setShowAddNewRole,
      refetch,
    );
  };

  const onCopyFromRoleChange = (value: string) => {
    handleCopyFromRoleChange(
      value,
      setCopyFromRole,
      addRoleSwitchToRole,
      addRoleSwitchToDefault,
    );
  };

  const checkSaveButtonEnabled = () => {
    return isSaveButtonEnabled(roleName, roleDescription, addRoleSaveLoading);
  };

  return (
    <div className={styles.addNewRolePage}>
      {/* Header */}
      <div className={styles.addNewRoleHeader}>
        <div className={styles.backButtonContainer}>
          <button
            className={styles.backButton}
            onClick={() => setShowAddNewRole(false)}
          >
            <Icon variant="leftarrow" size="small" color="#000000" width={16} height={16} />
          </button>
          <span className={styles.addNewRoleTitle}>Add New Role</span>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.copyFromRoleContainer}>
            <InputField
              label=""
              value={copyFromRole}
              placeholder="Copy from role"
              type="role-dropdown"
              options={availableRoles.map((role) => ({
                value: role.id,
                label: role.name,
              }))}
              optionKey="label"
              onChange={onCopyFromRoleChange}
              width="186px"
              height="32px"
            />
          </div>
          <div className={styles.saveChangesBtnContainer}>
            <Button
              variant="primary"
             
              onClick={onSaveNewRole}
              loading={addRoleSaveLoading}
              disabled={!checkSaveButtonEnabled()}
              className={styles.saveChangesBtn}
              width="62px"
              height="32px"
            >
              {addRoleSaveLoading ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>

      {/* Form Fields */}
      <div className={styles.addNewRoleFormSection}>
        {/* Role Name */}
        <div className={styles.addNewRoleFormField}>
          <InputField
            label="Role Name"
            required
            value={roleName}
            placeholder="e.g. Super User"
            onChange={(val: string) => setRoleName(val)}
            autoFocus
            maxLength={50}
          />
          <span className={styles.charCountHint}>{roleName.length}/50</span>
        </div>

        {/* Role Description */}
        <div className={styles.addNewRoleFormField}>
          <label className={styles.addNewRoleFieldLabel}>
            Role Description <span className={styles.required}>*</span>
          </label>
          <textarea
            className={styles.roleDescTextarea}
            value={roleDescription}
            onChange={(e) => {
              const val = e.target.value;
              setRoleDescription(
                val.length > 0
                  ? val.charAt(0).toUpperCase() + val.slice(1)
                  : val,
              );
            }}
            placeholder="e.g. Full access to all features"
            rows={3}
            maxLength={250}
          />
          <span className={styles.charCountHint}>
            {roleDescription.length}/250
          </span>
        </div>
      </div>

      {/* Search */}
      <div className={styles.featureSearchSection}>
        <SearchInput
          onChange={setAddRoleSearchQuery}
          placeholder="Search feature name"
          searchIcon
          iconSize="large"
          width="100%"
        />
      </div>

      {/* Feature Mapping Section with 2-Column Layout (Show/Disable only) */}
      <div className={styles.featureMappingSection}>
        {/* Table Header - 2 columns for RolesAndAccess */}
        <div className={styles.tableHeader}>
          <div className={styles.enableHeader}>
            <div
              className={styles.headerIcon}
              onClick={() => {
                // Toggle expand all for add role features
                if (isExpandMode) {
                  // Collapse all
                  addRoleExpandedItems.clear();
                  setIsExpandMode(false);
                } else {
                  // Expand all - add all feature IDs that have children
                  addRoleFeatures.forEach((feature) => {
                    if (feature.children.length > 0) {
                      addRoleToggleExpanded(feature.id);
                    }
                  });
                  setIsExpandMode(true);
                }
              }}
            >
              <Icon
                variant={isExpandMode ? "expand" : "collapse"}
                size="medium"
                width={16}
                height={16}
              />
            </div>
          </div>
          <div className={styles.featureNameHeader}>
            <span className={styles.headerText}>Feature Name</span>
          </div>
          {/* Only 2 columns for RolesAndAccess (no Required column) */}
          <div className={styles.actionColumnHeader}>
            <span className={styles.headerText}>Show/Hide</span>
            <div className={styles.infoIcon} data-tooltip={getHomeLabel('tooltip_show_hide', 'Select to display items; clear to hide them')}>
              <Icon variant="info" size="small" />
            </div>
          </div>
          <div className={styles.actionColumnHeader}>
            <span className={styles.headerText}>Disable/Enable</span>
            <div className={styles.infoIcon} data-tooltip={getHomeLabel('tooltip_disable_enable', 'Select to restrict editing of home screen fields; clear to allow editing')}>
              <Icon variant="info" size="small" />
            </div>
          </div>
        </div>

        {/* Features List - Using RoleFeatureGroup (RolesAndAccess only) */}
        <div className={styles.featuresContainer}>
          {addRoleIsLoading ? (
            <div className={styles.loadingState}>
              <p>Loading features...</p>
            </div>
          ) : addRoleError ? (
            <div className={styles.errorState}>
              <p className={styles.errorText}>
                Error loading features:{" "}
                {typeof addRoleError === "string"
                  ? addRoleError
                  : addRoleError?.message || "Unknown error"}
              </p>
            </div>
          ) : addRoleFeatures.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyText}>
                {addRoleSearchQuery
                  ? "No features found matching your search."
                  : "No features loaded from backend."}
              </p>
            </div>
          ) : (
            <div>
              {addRoleFeatures.map((feature) => (
                <RoleFeatureGroup
                  key={feature.id}
                  feature={feature}
                  onActionChange={handleAddRoleActionChange}
                  expandedItems={addRoleExpandedItems}
                  onExpandToggle={addRoleToggleExpanded}
                  readonly={false}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
