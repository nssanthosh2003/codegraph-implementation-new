import { useState, useCallback, useEffect } from "react";
import { FeatureTreeItem } from "../../model/featureMapping/featureMapping";
import { ActionItem } from "src/shared/services/appconfig/api.models";
import { transformApiResponseToDto } from "src/shared/services/appconfig/FeatureMapping/featureMappingDto";
import { useGlobalStore } from "@/common/store/globalStore";
import {
  LocalChange,
  applyLocalChangesToFeatures,
  overrideFeaturesToDisabled,
} from "./featureMappingHandlers";
import {
  useGetDefaultFeatureMapping,
  useGetRoleFeatureMapping,
  useUpdateFeatureMappingAction,
} from "src/shared/services/appconfig/FeatureMapping/useFeatureMapping";
import { toast } from "react-toastify";
import {
  filterFeatureTree,
  toggleExpandedState,
  getAllExpandableIds,
  transformFeatureMappingData,
  convertLegacyStatusToActionItem,
  convertActionItemToLegacyStatus,
  convertActionItemToOriginalAction,
} from "../../utils/featureMapping";

interface UseFeatureMappingReturn {
  features: FeatureTreeItem[];
  filteredFeatures: FeatureTreeItem[];
  searchQuery: string;
  expandedItems: Set<string>;
  isLoading: boolean;
  error: string | null;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  setSearchQuery: (query: string) => void;
  toggleFeature: (id: string, status: FeatureTreeItem["status"]) => void;
  toggleFeatureByAction: (
    id: string,
    actionItem: ActionItem,
    cascadeToChildren?: boolean,
  ) => void;
  saveChanges: () => Promise<void>;
  toggleExpanded: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  refetch: () => void;
}

interface UseFeatureMappingParams {
  roleCode?: string;
  mode?: "default" | "new-role-creation"; // Add mode option
  airlinecode?: string; // Add airlinecode parameter
}

/**
 * Enhanced feature mapping hook with ActionItem integration
 */
export function useFeatureMapping({
  roleCode,
  mode,
  airlinecode,
}: UseFeatureMappingParams = {}): UseFeatureMappingReturn {
  const setFeatureMapping = useGlobalStore((state) => state.setFeatureMapping);
  const setFeatureMappingLoaded = useGlobalStore(
    (state) => state.setFeatureMappingLoaded,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [localChanges, setLocalChanges] = useState<Record<string, LocalChange>>(
    {},
  );
  const [isSaving, setIsSaving] = useState(false);

  // Use appropriate query based on whether roleCode is provided
  const {
    data: defaultData,
    loading: defaultLoading,
    error: defaultError,
    refetch: refetchDefault,
  } = useGetDefaultFeatureMapping();

  const {
    data: roleData,
    loading: roleLoading,
    error: roleError,
    refetch: refetchRole,
  } = useGetRoleFeatureMapping({
    // Don't pass role parameter - get all roles and filter on client side
    isAdminPanelRequest: true,
    withDefaultRulesApplied: false,
  });

  const [updateFeatureMappingAction] = useUpdateFeatureMappingAction();

  // Determine which data to use with proper role filtering
  let apiData;
  if (roleCode && roleData?.getRoleFeatureMappingV2?.featureMapping) {
    // Find the specific role from the array of roles
    const roleMapping = roleData.getRoleFeatureMappingV2.featureMapping.find(
      (mapping) => mapping.role?.toLowerCase() === roleCode.toLowerCase(),
    );
    apiData = roleMapping;
  } else if (!roleCode) {
    apiData = defaultData?.getDefaultFeatureMappingV2?.featureMapping;
  }

  const isLoading = roleCode ? roleLoading : defaultLoading;
  const error = roleCode
    ? roleError?.message || null
    : defaultError?.message || null;

  // Transform API data and apply local changes
  const features = apiData
    ? applyLocalChangesToFeatures(
        transformFeatureMappingData(apiData),
        localChanges,
      )
    : [];

  // Features start collapsed by default; user expands as needed

  // Filter features based on search query
  const filteredFeatures = searchQuery.trim()
    ? filterFeatureTree(features, searchQuery)
    : features;

  // Legacy toggle feature function (for backward compatibility)
  const toggleFeature = useCallback(
    (id: string, status: FeatureTreeItem["status"]) => {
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

      const feature = findFeatureById(features, id);
      if (feature) {
        const actionItem = convertLegacyStatusToActionItem(
          status,
          feature.originalAction,
        );
        const originalAction = convertActionItemToOriginalAction(actionItem);

        setLocalChanges((prev) => ({
          ...prev,
          [feature.path]: {
            actionItem,
            legacyStatus: status,
            originalAction,
            path: feature.path,
          },
        }));
      }
    },
    [features],
  );

  // New ActionItem-based toggle function
  const toggleFeatureByAction = useCallback(
    (id: string, actionItem: ActionItem, cascadeToChildren = false) => {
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

      const feature = findFeatureById(features, id);

      if (!feature) {
        return;
      }

      const collectDescendants = (item: FeatureTreeItem): FeatureTreeItem[] => {
        if (item.children.length === 0) {
          return [];
        }

        return item.children.flatMap((child) => [
          child,
          ...collectDescendants(child),
        ]);
      };

      const applyActionToFeature = (
        targetFeature: FeatureTreeItem,
      ): LocalChange => {
        const legacyStatus = convertActionItemToLegacyStatus(actionItem);
        const originalAction = convertActionItemToOriginalAction(actionItem);

        return {
          actionItem,
          legacyStatus,
          originalAction,
          path: targetFeature.path,
        };
      };

      setLocalChanges((prev) => {
        const nextChanges: Record<string, LocalChange> = {
          ...prev,
          [feature.path]: applyActionToFeature(feature),
        };

        if (cascadeToChildren) {
          const descendants = collectDescendants(feature);

          // Cascade the action to all descendants regardless of canMakeAction
          // This ensures parent-child checkbox relationships work correctly
          descendants.forEach((descendant) => {
            nextChanges[descendant.path] = applyActionToFeature(descendant);
          });
        }

        return nextChanges;
      });
    },
    [features],
  );

  // Save all local changes to API using ActionItem values
  const saveChanges = useCallback(async () => {
    if (Object.keys(localChanges).length === 0) return;

    try {
      setIsSaving(true);

      // Convert local changes to API format using ActionItem values
      const actionEntries = Object.values(localChanges).map((change) => ({
        path: change.path,
        action: change.actionItem, // Use ActionItem directly
      }));

      const input = {
        role: roleCode,
        actionEntry: actionEntries,
      };

      const result = await updateFeatureMappingAction({
        variables: {
          input: [input],
        },
      });

      if (result.data?.updateFeatureMappingActionUpdate) {
        // Clear local changes on successful save
        setLocalChanges({});

        // Show success toast
        toast.success("Feature mapping updated successfully!");

        // Refresh data immediately and push updated DTO to globalStore.
        if (roleCode) {
          const { data } = await refetchRole();
          const dto = transformApiResponseToDto(
            data?.getRoleFeatureMappingV2 ?? data,
          );
          if (dto) {
            setFeatureMappingLoaded(false);
            setFeatureMapping(dto);
            setFeatureMappingLoaded(true);
          }
        } else {
          const { data } = await refetchDefault();
          const dto = transformApiResponseToDto(
            data?.getDefaultFeatureMappingV2 ?? data,
          );
          if (dto) {
            setFeatureMappingLoaded(false);
            setFeatureMapping(dto);
            setFeatureMappingLoaded(true);
          }
        }
      }
    } catch (error) {
      // Show error toast
      toast.error("Failed to update feature mapping. Please try again.");
      throw error;
    } finally {
      setIsSaving(false);
    }
  }, [
    localChanges,
    roleCode,
    updateFeatureMappingAction,
    refetchRole,
    refetchDefault,
    setFeatureMapping,
    setFeatureMappingLoaded,
  ]);

  // Toggle expanded state for tree items
  const toggleExpanded = useCallback((id: string) => {
    setExpandedItems((prev) => toggleExpandedState(prev, id));
  }, []);

  // Expand all expandable items
  const expandAll = useCallback(() => {
    const allExpandableIds = getAllExpandableIds(features);
    setExpandedItems(new Set(allExpandableIds));
  }, [features]);

  // Collapse all items
  const collapseAll = useCallback(() => {
    setExpandedItems(new Set());
  }, []);

  // Refetch function
  const refetch = useCallback(() => {
    // Clear local changes when refetching new data
    setLocalChanges({});

    if (roleCode) {
      refetchRole();
    } else {
      refetchDefault();
    }
  }, [roleCode, refetchRole, refetchDefault]);

  return {
    features,
    filteredFeatures,
    searchQuery,
    expandedItems,
    isLoading,
    error,
    hasUnsavedChanges: Object.keys(localChanges).length > 0,
    isSaving,
    setSearchQuery,
    toggleFeature,
    toggleFeatureByAction,
    saveChanges,
    toggleExpanded,
    expandAll,
    collapseAll,
    refetch,
  };
}
