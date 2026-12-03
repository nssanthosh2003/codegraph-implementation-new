/**
 * Service functions for RolesAndAccess operations
 * Following coding standards: Keep hooks under 300 lines by extracting services
 */

import { ActionUpdateEntryInput, ActionItem, NewRoleInput } from 'src/shared/services/appconfig/api.models'
import { FeatureTreeItem } from '../../model/featureMapping/featureMapping'
import { convertLegacyStatusToActionItem } from '../featureMapping'

/**
 * Collect all feature states for role save operation
 */
export function collectAllFeatureStates(
  finalFeatures: FeatureTreeItem[],
  featureChanges: Map<string, ActionItem>,
  selectedRole: string | null
): ActionUpdateEntryInput[] {
  const actionEntries: ActionUpdateEntryInput[] = []
  
  // Helper function to recursively collect all features with their current states
  const collectFeatureStates = (items: FeatureTreeItem[]): void => {
    items.forEach(item => {
      // Convert current feature state to ActionItem
      let currentActionItem: ActionItem
      
      // Check if this feature was manually changed
      const manualChange = featureChanges.get(item.id)
      if (manualChange !== undefined) {
        // Use the manual change (already correct ActionItem)
        currentActionItem = manualChange
      } else {
        // Use the current displayed state
        if (selectedRole) {
          // Role selected - use the role's original state converted properly
          currentActionItem = convertLegacyStatusToActionItem(item.status, item.originalAction)
        } else {
          // No role selected - everything should be hidden by default
          currentActionItem = ActionItem.Hide
        }
      }
      
      // Add this feature to action entries using path (not id)
      actionEntries.push({
        path: item.path || item.id, // Use path if available, fallback to id
        action: currentActionItem
      })
      
      // Process children recursively
      collectFeatureStates(item.children)
    })
  }
  
  collectFeatureStates(finalFeatures)
  return actionEntries
}

/**
 * Execute role save operation
 */
export async function executeRoleSave(
  params: {
    roleName: string
    roleDescription: string
    copyFromRole?: string
  },
  actionEntries: ActionUpdateEntryInput[],
  addNewRoleMutation: any
): Promise<{ success: boolean; error?: any; data?: any }> {
  try {
    const newRoleInput: NewRoleInput = {
      role: params.copyFromRole || '', // Source role to copy from (empty for new from scratch)
      newRole: params.roleName,
      newRoleDetails: params.roleDescription,
      actionEntries
    }

    const result = await addNewRoleMutation({
      variables: {
        input: newRoleInput
      }
    })

    return { success: true, data: result.data }

  } catch (error) {
    return { success: false, error }
  }
}