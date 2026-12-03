/**
 * SKUMapping Input Builders
 * Mutation input builder functions and domain interfaces
 * Migrated from services/SKUMapping/skuMappingService.ts
 */

// Note: using plain object return types to avoid InputMaybe<T> conflicts with mutation hook interfaces

// ─── Domain Interfaces ───────────────────────────────────────────────────────

export interface SKUData {
  id: string;
  code: string;
  description: string;
  sku_category: string;
  sku_type: string;
  capping: number;
  unit_capping?: number;
  service_capping?: number;
  passengerTypeCodes: string[];
  ranking: number;
  level: string;
  is_enabled: boolean;
  is_quick_action: boolean;
}

export interface SKURowInput {
  code: string;
  description: string;
  is_enabled: string;
  is_quick_action: string;
  level: string;
  ranking: number;
  capping: number;
}

export interface SKUCreatePayload {
  skuCategory: string;
  skuDetails: SKURowInput[];
}

export interface SKUUpdatePayload {
  id: string;
  code: string;
  description: string;
  is_enabled: string;
  is_quick_action: string;
  level: string;
  ranking: number;
  capping: number;
}

export interface SKUTypePayload {
  name: string;
  capping: number;
}

export interface SKUCategoryPayload {
  skuType: string;
  skuCategories: Array<{
    name: string;
    ranking: number;
  }>;
}

export interface HierarchyData {
  code: string;
  name: string;
  parentValue?: string;
}

// ─── Helper: extract passenger type codes from row ───────────────────────────

function extractPassengerTypeCodes(row: any): string[] {
  if (Array.isArray(row.passengerTypeCodes)) return row.passengerTypeCodes;
  if (typeof row.passengerTypeCodes === 'string' && row.passengerTypeCodes.trim()) {
    return row.passengerTypeCodes.split(',').map((code: string) => code.trim()).filter(Boolean);
  }
  if (row._passengerTypeCodesArray) return row._passengerTypeCodesArray;
  return [];
}

// ─── Input Builders ──────────────────────────────────────────────────────────

export function buildSKUInput(row: any) {
  return {
    code: row.code,
    description: row.description,
    is_enabled: row.is_enabled ? 'Y' : 'N',
    is_quick_action: row.is_quick_action ? 'Y' : 'N',
    level: row.level || 'Bound',
    ranking: parseInt(row.ranking) || 1,
    capping: parseInt(row.service_capping || row.capping) || 1,
    passengerTypeCodes: extractPassengerTypeCodes(row),
  };
}

export function buildSKUCreateInput(row: any, categoryId?: number) {
  const skuInput = buildSKUInput(row);
  return {
    skuCategory: row.sku_category,
    skuDetails: [
      categoryId !== undefined
        ? { ...skuInput, sku_category_id: categoryId }
        : skuInput,
    ],
  };
}

export function buildSKUUpdateInput(existingSku: any, row: any) {
  const isCodeChanging = existingSku.code !== row.code;

  return {
    id: existingSku.id,
    code: existingSku.code,
    description: row.description,
    is_enabled: row.is_enabled ? 'Y' : 'N',
    is_quick_action: row.is_quick_action ? 'Y' : 'N',
    categoryName: row.sku_category,
    level: row.level || existingSku.level,
    ranking: parseInt(row.ranking) || existingSku.ranking,
    capping: parseInt(row.service_capping || row.capping) || existingSku.capping,
    passengerTypeCodes: extractPassengerTypeCodes(row),
    ...(isCodeChanging && { newCode: row.code }),
  };
}

export function findExistingSKU(skuData: any[], id: string): any | undefined {
  return skuData.find((sku: any) => sku.id.toString() === id || sku.id === parseInt(id));
}

export function buildSKUTypeInput(name: string, unitCapping?: number, level?: string) {
  const parsedCapping = Number(unitCapping ?? 0);
  const normalizedCapping = Number.isFinite(parsedCapping) ? Math.trunc(parsedCapping) : 0;
  return {
    name,
    capping: normalizedCapping,
    level: level || 'Bound'
  };
}

export function buildSKUCategoryInput(skuType: string, name: string, typeId?: number) {
  return {
    skuType,
    skuCategories: [
      typeId !== undefined
        ? { name, ranking: 0, skuTypeId: typeId }
        : { name, ranking: 0 },
    ],
  };
}

export function processSKUHierarchyData(
  hierarchyData: any,
  field: string,
  newOptions: any[]
): { key: string; data: HierarchyData } | null {
  const newItem = Array.isArray(newOptions) ? newOptions[newOptions.length - 1] : newOptions;

  if (!newItem || !newItem.value) return null;

  const itemData: HierarchyData = {
    code: newItem.value || newItem.code,
    // Do NOT use newItem.label as the name for sku types/categories.
    // The design system sets label = the second hierarchicalInputs field value (unit_capping),
    // which would corrupt the stored name. The value IS the correct name for both sku_type
    // and sku_category since they use their names as identifiers.
    name: newItem.name || newItem.value || newItem.code
  };

  if (field === 'sku_category') {
    itemData.parentValue = newItem.parentValue || newItem.parentCode;
  }

  return {
    key: `${field === 'sku_type' ? 'type' : 'category'}_${itemData.code}`,
    data: itemData
  };
}

export function getHierarchyDataFromRefs(
  hierarchyDataRef: any,
  hierarchyData: any,
  field: string,
  value: string
): HierarchyData | undefined {
  const key = `${field}_${value}`;
  return hierarchyDataRef.current[key] || hierarchyData[key];
}

export function processNamesFromHierarchy(
  row: any,
  hierarchyDataFromTable: any,
  hierarchyDataRef: any,
  hierarchyData: any
): { skuType: string; skuCategory: string } {
  let skuType = row.sku_type?.trim();
  let skuCategory = row.sku_category?.trim();

  if (hierarchyDataFromTable) {
    if (skuType && !skuType.includes('(')) {
      const typeHierarchy = hierarchyDataFromTable[skuType];
      if (typeHierarchy?.name) skuType = typeHierarchy.name;
    }
    if (skuCategory && !skuCategory.includes('(')) {
      const categoryHierarchy = hierarchyDataFromTable[skuCategory];
      if (categoryHierarchy?.name) skuCategory = categoryHierarchy.name;
    }
  }

  if (skuType && !skuType.includes('(')) {
    const typeHierarchyData = getHierarchyDataFromRefs(hierarchyDataRef, hierarchyData, 'type', skuType);
    if (typeHierarchyData) skuType = typeHierarchyData.name;
  }

  if (skuCategory && !skuCategory.includes('(')) {
    const categoryHierarchyData = getHierarchyDataFromRefs(hierarchyDataRef, hierarchyData, 'category', skuCategory);
    if (categoryHierarchyData) skuCategory = categoryHierarchyData.name;
  }

  return { skuType, skuCategory };
}
