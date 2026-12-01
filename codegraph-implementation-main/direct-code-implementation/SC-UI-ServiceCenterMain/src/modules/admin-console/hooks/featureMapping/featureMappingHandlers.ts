import { FeatureTreeItem } from '../../model/featureMapping/featureMapping';
import { ActionItem } from 'src/shared/services/appconfig/api.models';

/**
 * Enhanced local changes tracking with ActionItem support
 */
export interface LocalChange {
  actionItem: ActionItem;
  legacyStatus: FeatureTreeItem['status'];
  originalAction: string;
  path: string;
}

/**
 * Apply local changes to a list of features recursively
 */
export const applyLocalChangesToFeatures = (
  features: FeatureTreeItem[],
  localChanges: Record<string, LocalChange>,
): FeatureTreeItem[] => {
  return features.map((feature) => applyLocalChangesToFeature(feature, localChanges));
};

/**
 * Apply local changes to a single feature recursively
 */
export const applyLocalChangesToFeature = (
  feature: FeatureTreeItem,
  localChanges: Record<string, LocalChange>,
): FeatureTreeItem => {
  const updatedFeature = { ...feature };

  const localChange = localChanges[feature.path];
  if (localChange) {
    updatedFeature.status = localChange.legacyStatus;
    updatedFeature.originalAction = localChange.originalAction;
  }

  if (feature.children.length > 0) {
    updatedFeature.children = feature.children.map((child) =>
      applyLocalChangesToFeature(child, localChanges),
    );
  }

  return updatedFeature;
};

/**
 * Override all features to DISABLED for new role creation
 */
export const overrideFeaturesToDisabled = (features: FeatureTreeItem[]): FeatureTreeItem[] => {
  return features.map((feature) => overrideFeatureToDisabled(feature));
};

/**
 * Recursively set a feature and all its children to DISABLED
 */
export const overrideFeatureToDisabled = (feature: FeatureTreeItem): FeatureTreeItem => {
  const updatedFeature = { ...feature, status: 'DISABLE' as any };

  if (feature.children.length > 0) {
    updatedFeature.children = feature.children.map((child) =>
      overrideFeatureToDisabled(child),
    );
  }

  return updatedFeature;
};
