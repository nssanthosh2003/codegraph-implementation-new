import { FeatureTreeItem } from '../../model/featureMapping/featureMapping';
import { FeatureMappingV2 } from 'src/shared/services/appconfig/api.models';

function mapActionToStatus(actionString: string): FeatureTreeItem['status'] {
  switch (actionString.toLowerCase()) {
    case 'enable':
    case 'show':
      return 'ENABLE';
    case 'disable':
      return 'DISABLE';
    case 'hide':
      return 'HIDDEN';
    case 'required':
    case 'optional':
      return 'ENABLE';
    default:
      return 'ENABLE';
  }
}

function findRootChildren(childrenMap: Record<string, any>): any[] {
  const allChildrenIds = new Set(Object.keys(childrenMap));
  const referencedIds = new Set<string>();

  Object.values(childrenMap).forEach((child: any) => {
    if (child.childrenIds) {
      child.childrenIds.forEach((id: string) => referencedIds.add(id));
    }
  });

  const rootIds = Array.from(allChildrenIds).filter((id) => !referencedIds.has(id));
  return rootIds.map((id) => childrenMap[id]).filter(Boolean);
}

function transformChildToTreeItem(
  child: any,
  childrenMap: Record<string, any>,
  depth: number,
): FeatureTreeItem {
  const getItemType = (typeName: string): 'feature' | 'component' | 'subComponent' | 'field' => {
    switch (typeName) {
      case 'component': return 'component';
      case 'subComponent': return 'subComponent';
      case 'field': return 'field';
      default: return 'field';
    }
  };

  const treeItem: FeatureTreeItem = {
    id: child.path || child.id,
    name: child.alias || child.name,
    path: child.path,
    status: mapActionToStatus(child.action.action),
    originalAction: child.action.action,
    permission: child.permission,
    type: getItemType(child.type.typeName),
    children: [],
    depth,
    uiId: child.id,
    canMakeAction: child.canMakeAction !== false,
  };

  if (child.childrenIds && child.childrenIds.length > 0) {
    treeItem.children = child.childrenIds
      .map((childId: string) => childrenMap[childId])
      .filter(Boolean)
      .map((childItem: any) => transformChildToTreeItem(childItem, childrenMap, depth + 1));
  }

  return treeItem;
}

function transformFeatureToTreeItem(feature: any, depth: number): FeatureTreeItem {
  const featureId =
    feature.path || `feature_${feature.featureName.toLowerCase().replace(/\s+/g, '_')}`;

  const featureItem: FeatureTreeItem = {
    id: featureId,
    name: feature.alias || feature.featureName,
    path: feature.featureName.toLowerCase().replace(/\s+/g, '_'),
    status: mapActionToStatus(feature.action.action),
    originalAction: feature.action.action,
    permission: feature.permission,
    type: 'feature',
    children: [],
    depth,
    uiId: featureId,
    canMakeAction: feature.canMakeAction !== false,
  };

  if (feature.children && typeof feature.children === 'object') {
    const childrenMap = feature.children;
    const rootChildren = findRootChildren(childrenMap);
    featureItem.children = rootChildren.map((child) =>
      transformChildToTreeItem(child, childrenMap, depth + 1),
    );
  }

  return featureItem;
}

/**
 * Transforms V2 API data into hierarchical tree structure for UI display
 */
export function transformFeatureMappingData(data: FeatureMappingV2 | any): FeatureTreeItem[] {
  let actualData: FeatureMappingV2;

  if (data.featureMapping) {
    actualData = Array.isArray(data.featureMapping) ? data.featureMapping[0] : data.featureMapping;
  } else if (data.feature) {
    actualData = data;
  } else {
    return [];
  }

  if (!actualData?.feature || !Array.isArray(actualData.feature)) {
    return [];
  }

  return actualData.feature.map((feature) => transformFeatureToTreeItem(feature, 0));
}