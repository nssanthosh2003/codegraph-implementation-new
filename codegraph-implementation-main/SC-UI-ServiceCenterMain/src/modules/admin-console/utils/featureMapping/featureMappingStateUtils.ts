import { FeatureTreeItem } from '../../model/featureMapping/featureMapping';
import { ActionItem } from 'src/shared/services/appconfig/api.models';

/**
 * Frontend checkbox state representation
 */
export interface CheckboxStates {
  show: boolean;
  disable: boolean;
  required: boolean;
}

/**
 * UI disabled states for checkboxes
 */
export interface CheckboxDisabledStates {
  showDisabled: boolean;
  disableDisabled: boolean;
  requiredDisabled: boolean;
}

/**
 * Available actions for different item types
 */
export interface AvailableActions {
  show: boolean;
  disable: boolean;
  required: boolean;
}

/**
 * Maps backend ActionItem to frontend checkbox states
 */
export function mapBackendToFrontend(
  backendAction: ActionItem,
  itemType: FeatureTreeItem['type'],
): CheckboxStates {
  const states: CheckboxStates = { show: false, disable: false, required: false };

  switch (backendAction) {
    case ActionItem.Hide:
      return { show: false, disable: false, required: false };

    case ActionItem.Enable:
    case ActionItem.Show:
      return { show: true, disable: false, required: false };

    case ActionItem.Disable:
      return { show: true, disable: true, required: false };

    case ActionItem.Required:
      return itemType === 'field'
        ? { show: true, disable: false, required: true }
        : { show: true, disable: false, required: false };

    case ActionItem.Optional:
      return { show: true, disable: false, required: false };

    default:
      return states;
  }
}

/**
 * Maps frontend checkbox states to backend ActionItem
 */
export function mapFrontendToBackend(
  checkboxStates: CheckboxStates,
  itemType: FeatureTreeItem['type'],
): ActionItem {
  const { show, disable, required } = checkboxStates;

  if (itemType === 'feature' || itemType === 'component' || itemType === 'subComponent') {
    if (!show) return ActionItem.Hide;
    if (show && disable) return ActionItem.Disable;
    if (show && !disable) return ActionItem.Show;
  }

  if (itemType === 'field') {
    if (!show) return ActionItem.Hide;
    if (show && required) return ActionItem.Required;
    if (show && disable) return ActionItem.Disable;
    if (show && !disable && !required) return ActionItem.Show;
  }

  return ActionItem.Hide;
}

/**
 * Determines which checkboxes should be available based on item type
 */
export function getAvailableActions(itemType: FeatureTreeItem['type']): AvailableActions {
  switch (itemType) {
    case 'feature':
    case 'component':
    case 'subComponent':
      return { show: true, disable: true, required: false };
    case 'field':
      return { show: true, disable: true, required: true };
    default:
      return { show: true, disable: true, required: false };
  }
}

/**
 * Calculates which checkboxes should be disabled based on current states
 */
export function getCheckboxDisabledStates(
  checkboxStates: CheckboxStates,
  itemType: FeatureTreeItem['type'],
): CheckboxDisabledStates {
  const { show, disable } = checkboxStates;

  if (itemType === 'field') {
    return {
      showDisabled: false,
      disableDisabled: !show,
      requiredDisabled: !show || disable,
    };
  }

  return {
    showDisabled: false,
    disableDisabled: !show,
    requiredDisabled: true,
  };
}

/**
 * Handles automatic state adjustments when checkboxes change
 */
export function handleStateChange(
  currentStates: CheckboxStates,
  changedAction: 'show' | 'disable' | 'required',
  newValue: boolean,
  itemType: FeatureTreeItem['type'],
): CheckboxStates {
  const newStates = { ...currentStates };
  newStates[changedAction] = newValue;

  if (changedAction === 'show' && !newValue) {
    newStates.disable = false;
    newStates.required = false;
    return newStates;
  }

  if (changedAction === 'disable' && newValue && itemType === 'field') {
    newStates.required = false;
    return newStates;
  }

  if (changedAction === 'required' && newValue && itemType === 'field') {
    newStates.show = true;
    newStates.disable = false;
    return newStates;
  }

  return newStates;
}

/**
 * Converts legacy FeatureTreeItem status and originalAction to ActionItem
 */
export function convertLegacyStatusToActionItem(
  status: FeatureTreeItem['status'],
  originalAction?: string,
): ActionItem {
  if (originalAction) {
    switch (originalAction.toLowerCase()) {
      case 'enable':
      case 'show':
        return ActionItem.Show;
      case 'disable':
        return ActionItem.Disable;
      case 'hide':
        return ActionItem.Hide;
      case 'required':
        return ActionItem.Required;
      case 'optional':
        return ActionItem.Optional;
    }
  }

  switch (status) {
    case 'ENABLE':
      return ActionItem.Show;
    case 'DISABLE':
      return ActionItem.Disable;
    case 'READ_ONLY':
      return ActionItem.Show;
    case 'HIDDEN':
      return ActionItem.Hide;
    default:
      return ActionItem.Hide;
  }
}

/**
 * Converts ActionItem to original action string format for API
 */
export function convertActionItemToOriginalAction(actionItem: ActionItem): string {
  switch (actionItem) {
    case ActionItem.Enable:
    case ActionItem.Show:
      return 'show';
    case ActionItem.Disable:
      return 'disable';
    case ActionItem.Hide:
      return 'hide';
    case ActionItem.Required:
      return 'required';
    case ActionItem.Optional:
      return 'optional';
    default:
      return 'show';
  }
}

/**
 * Converts ActionItem to legacy FeatureTreeItem status
 */
export function convertActionItemToLegacyStatus(actionItem: ActionItem): FeatureTreeItem['status'] {
  switch (actionItem) {
    case ActionItem.Enable:
    case ActionItem.Show:
      return 'ENABLE';
    case ActionItem.Disable:
      return 'DISABLE';
    case ActionItem.Required:
    case ActionItem.Optional:
      return 'ENABLE';
    case ActionItem.Hide:
      return 'HIDDEN';
    default:
      return 'HIDDEN';
  }
}
