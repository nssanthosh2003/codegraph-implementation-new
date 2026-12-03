import React from 'react';
import {
  validateSKUData,
  validateSKUCreateInput,
  checkTypeExists,
  checkCategoryExists,
} from '../../utils/SKUMapping';
import {
  buildSKUCreateInput,
  buildSKUUpdateInput,
  findExistingSKU,
  buildSKUTypeInput,
  buildSKUCategoryInput,
  processSKUHierarchyData,
  processNamesFromHierarchy,
} from '../../utils/SKUMapping/skuMappingInputBuilders';
import { exportToExcel } from '../../utils/excelUtils';

export interface SaveRowContext {
  skuData: any[];
  skuTypes: any[];
  skuCategories: any[];
  hierarchyData: any;
  hierarchyDataRef: React.MutableRefObject<any>;
  setIsCreating: (v: boolean) => void;
  createSku: (opts: any) => Promise<any>;
  updateSku: (opts: any) => Promise<any>;
  createSkuTypeService: (opts: any) => Promise<any>;
  createSkuCategoryService: (opts: any) => Promise<any>;
  refetchAllData: () => void;
}



export async function saveSKURow(
  id: string,
  row: any,
  hierarchyDataFromTable: any,
  ctx: SaveRowContext,
): Promise<void> {
  const validationError = validateSKUData(row);
  if (validationError) throw new Error(validationError);

  try {
    ctx.setIsCreating(true);

    const { skuType: rawSkuType, skuCategory } = processNamesFromHierarchy(
      { ...row, sku_type: row.sku_type?.trim(), sku_category: row.sku_category?.trim() },
      hierarchyDataFromTable,
      ctx.hierarchyDataRef,
      ctx.hierarchyData,
    );

    // Guard: if processNamesFromHierarchy resolved sku_type to a purely numeric value,
    // it means hierarchyData stored a corrupted entry (unit_capping value as the name).
    // Recover by using the original row value if it is non-numeric, otherwise throw.
    const isNumeric = (v: string) => /^\d+(\.\d+)?$/.test(v.trim());
    let skuType = rawSkuType;
    if (skuType && isNumeric(skuType)) {
      const originalType = row.sku_type?.trim();
      if (originalType && !isNumeric(originalType)) {
        skuType = originalType; // restore the correct type name
      } else {
        throw new Error(
          `Type name "${skuType}" is invalid — a numeric value was captured instead of the type name. Please close the form, reopen it, and re-enter the Type Name.`
        );
      }
    }

    const processedRow = { ...row, sku_type: skuType, sku_category: skuCategory };
    const existingSku = findExistingSKU(ctx.skuData, id);

    // RENAME FALLBACK: if new sku_category or sku_type not found AND editing existing SKU,
    // user is renaming the entity via offcanvas pencil (not creating new).
    // Keep current names so the SKU update doesn't fail with "entity not found".
    // onSaveHierarchyEntity will rename the entity afterward.
    let finalRow = processedRow;
    let renamedInFallback = false;
    if (existingSku) {
      if (finalRow.sku_category && !checkCategoryExists(ctx.skuCategories, finalRow.sku_category)) {
        finalRow = { ...finalRow, sku_category: existingSku.sku_category };
        renamedInFallback = true;
      }
      if (finalRow.sku_type && !checkTypeExists(ctx.skuTypes, finalRow.sku_type)) {
        finalRow = { ...finalRow, sku_type: existingSku.sku_type };
        renamedInFallback = true;
      }
    }

    if (existingSku) {
      const updateInput = buildSKUUpdateInput(existingSku, finalRow);
      try {
        const result = await ctx.updateSku({ variables: { input: updateInput } });
        if (!result.data?.updateSku) throw new Error('SKU update failed - no data returned');
      } catch (updateError) {
          const msg = (updateError as any).message || '';
          throw new Error(msg.startsWith('SKU update failed') ? msg : `SKU update failed: ${msg}`);
      }
    } else {
      const typeCreatedByOptions = ctx.hierarchyDataRef.current[`type_${processedRow.sku_type}`];
      const categoryCreatedByOptions = ctx.hierarchyDataRef.current[`category_${processedRow.sku_category}`];
      let resolvedTypeName = processedRow.sku_type;
      let resolvedCategoryName = processedRow.sku_category;
      let createdTypeId: number | undefined;
      let createdCategoryId: number | undefined;

      // Step 1: Create Type — wait for response, capture returned id.
      const typeExists = checkTypeExists(ctx.skuTypes, processedRow.sku_type) || !!typeCreatedByOptions;
      if (!typeExists && processedRow.sku_type) {
        try {
          const parsedUnitCapping = Number(processedRow.unit_capping ?? row?.unit_capping ?? 0);
          const unitCapping = Number.isFinite(parsedUnitCapping) ? parsedUnitCapping : 0;
          const typeLevel = processedRow.type_level || row?.type_level || 'Bound';
          
          const typeResult = await ctx.createSkuTypeService({
            variables: { input: buildSKUTypeInput(processedRow.sku_type, unitCapping, typeLevel) },
          });
          if (!typeResult.data?.createSkuType) throw new Error('Type creation failed - no data returned');
          resolvedTypeName = typeResult.data.createSkuType.name || processedRow.sku_type;
          createdTypeId = typeResult.data.createSkuType.id;
          // Mark as created in current flow so onUpdateOptions won't duplicate.
          ctx.hierarchyDataRef.current = {
            ...ctx.hierarchyDataRef.current,
            [`type_${processedRow.sku_type}`]: { code: processedRow.sku_type, name: resolvedTypeName },
          };
        } catch (typeError) {
          ctx.setIsCreating(false);
          throw new Error(`Type creation failed: ${(typeError as any).message}`);
        }
      }

      // Step 2: Create Category — wait for response, pass typeId from Step 1, capture returned id.
      const categoryExists = checkCategoryExists(ctx.skuCategories, processedRow.sku_category) || !!categoryCreatedByOptions;
      if (!categoryExists && processedRow.sku_category) {
        try {
          const categoryResult = await ctx.createSkuCategoryService({
            variables: {
              input: buildSKUCategoryInput(resolvedTypeName, processedRow.sku_category, createdTypeId),
            },
          });
          if (categoryResult.data?.createSkucategory) {
            resolvedCategoryName =
              categoryResult.data.createSkucategory?.[0]?.name || processedRow.sku_category;
            createdCategoryId = categoryResult.data.createSkucategory?.[0]?.id;
            // Mark as created in current flow so onUpdateOptions won't duplicate.
            ctx.hierarchyDataRef.current = {
              ...ctx.hierarchyDataRef.current,
              [`category_${processedRow.sku_category}`]: {
                code: processedRow.sku_category,
                name: resolvedCategoryName,
                parentValue: resolvedTypeName,
              },
            };
          } else {
            throw new Error('Category creation failed - no data returned');
          }
        } catch (categoryError) {
          ctx.setIsCreating(false);
          throw new Error(`Category creation failed: ${(categoryError as any).message}`);
        }
      }

      // Step 3: Create SKU — wait for response, pass categoryId from Step 2.
      const createInput = buildSKUCreateInput(
        { ...processedRow, sku_type: resolvedTypeName, sku_category: resolvedCategoryName },
        createdCategoryId,
      );
      const createValidationError = validateSKUCreateInput(createInput);
      if (createValidationError) throw new Error(createValidationError);

      try {
        const result = await ctx.createSku({ variables: { input: createInput } });
        if (!result.data?.createSku) throw new Error('SKU creation failed - no data returned');
      } catch (skuError) {
        ctx.setIsCreating(false);
        const msg = (skuError as any).message || '';
        throw new Error(msg.startsWith('SKU creation failed') ? msg : `SKU creation failed: ${msg}`);
      }
    }

    ctx.setIsCreating(false);
    // Skip fire-and-forget refetch when rename fallback was applied:
    // onSaveHierarchyEntity will refetch after the entity is renamed,
    // preventing a stale-data race condition.
    if (!renamedInFallback) {
      ctx.refetchAllData();
    }
  } catch (err: any) {
    ctx.setIsCreating(false);
    // Avoid double prefix for top-level error as well
    const msg = err?.message || 'Failed to save SKU. Please try again.';
    if (
      msg.startsWith('SKU creation failed') ||
      msg.startsWith('SKU update failed') ||
      msg.startsWith('Type creation failed')
    ) {
      throw new Error(msg);
    }
    throw new Error(`SKU operation failed: ${msg}`);
  }
}

export interface UpdateOptionsContext {
  hierarchyData: any;
  hierarchyDataRef: React.MutableRefObject<any>;
  setHierarchyData: (updater: (prev: any) => any) => void;
  createSkuTypeService: (opts: any) => Promise<any>;
  createSkuCategoryService: (opts: any) => Promise<any>;
  refetchAllData: () => void;
}

export async function updateSKUOptions(
  fieldKey: string,
  newOptions: any[],
  ctx: UpdateOptionsContext,
): Promise<void> {
  const processedData = processSKUHierarchyData(ctx.hierarchyData, fieldKey, newOptions);
  if (!processedData) return;

  const { key, data } = processedData;

  // Update local UI state only so the dropdown shows the new option.
  // All backend creation (Type → Category → SKU) happens strictly in saveSKURow
  // after the user clicks Save, using the returned IDs to chain calls.
  // Firing creates here caused parallel, out-of-order API calls that raced each other.
  if (fieldKey === 'sku_type') {
    ctx.setHierarchyData((prev: any) => ({ ...prev, [key]: data }));
  } else if (fieldKey === 'sku_category') {
    const newCategory = Array.isArray(newOptions) ? newOptions[newOptions.length - 1] : newOptions;
    let parentType = newCategory?.parentValue || data.parentValue || '';
    if (!parentType) {
      const hierarchyEntries = Object.entries(ctx.hierarchyDataRef.current || {});
      const lastTypeEntry = hierarchyEntries
        .filter(([entryKey]) => entryKey.startsWith('type_'))
        .map(([, entryValue]) => entryValue as any)
        .pop();
      parentType = lastTypeEntry?.name || lastTypeEntry?.code || '';
    }
    const categoryDataWithParent = { ...data, parentValue: parentType };
    ctx.setHierarchyData((prev: any) => ({ ...prev, [key]: categoryDataWithParent }));
  }
}

export interface DownloadContext {
  skuData: any[];
  setUploadProgress: (v: string | null) => void;
}

export function downloadSKUData(ctx: DownloadContext): void {
  if (ctx.skuData.length === 0) {
    ctx.setUploadProgress('No data to export');
    setTimeout(() => ctx.setUploadProgress(null), 3000);
    return;
  }
  try {
    const exportData = ctx.skuData.map((item) => ({
      code: item.code,
      description: item.description,
      sku_type: item.sku_type,
      unit_capping: item.unit_capping,
      sku_category: item.sku_category,
      service_capping: item.service_capping,
      passengerTypeCodes: Array.isArray(item.passengerTypeCodes)
        ? item.passengerTypeCodes.join(', ')
        : item.passengerTypeCodes || '',
      ranking: item.ranking,
      level: item.level,
      is_enabled: item.is_enabled,
      is_quick_action: item.is_quick_action,
    }));
    exportToExcel(exportData, 'sku_mapping_export', [
      { key: 'code', header: 'SKU Code' },
      { key: 'description', header: 'Description' },
      { key: 'sku_type', header: 'Type' },
      { key: 'unit_capping', header: 'Unit Capping' },
      { key: 'sku_category', header: 'Category' },
      { key: 'service_capping', header: 'Service Capping' },
      { key: 'passengerTypeCodes', header: 'Passenger Type Codes' },
      { key: 'ranking', header: 'Ranking' },
      { key: 'level', header: 'Level' },
      { key: 'is_enabled', header: 'Enabled' },
      { key: 'is_quick_action', header: 'Quick Action' },
    ]);
    ctx.setUploadProgress('Export successful');
    setTimeout(() => ctx.setUploadProgress(null), 3000);
  } catch {
    ctx.setUploadProgress('Export failed');
    setTimeout(() => ctx.setUploadProgress(null), 3000);
  }
}