/**
 * Handler functions for RolesAndAccess component
 * Following coding standards: Functions must be in .ts files, not .tsx
 */

import { toast } from 'react-toastify'

/**
 * Handle new role save with form validation
 */
export async function handleSaveNewRole(
  roleName: string,
  roleDescription: string,
  copyFromRole: string,
  addRoleSaveNewRole: (params: any) => Promise<any>,
  setShowAddNewRole: (show: boolean) => void,
  refetch: () => void
): Promise<void> {
  // Form validation
  if (!roleName.trim()) {
    toast.error("Role name is required")
    return
  }
  
  if (!roleDescription.trim()) {
    toast.error("Role description is required")
    return
  }
  
  try {
    const result = await addRoleSaveNewRole({
      roleName: roleName.trim(),
      roleDescription: roleDescription.trim(),
      copyFromRole: copyFromRole || undefined
    })

    if (result.success) {
      // Success - show toast first, then navigate back with delay
      toast.success("Role created successfully!")
      
      // Add delay to ensure toast is visible before navigation
      setTimeout(() => {
        setShowAddNewRole(false)
        refetch() // Refresh roles list
      }, 1000) // 1 second delay
    } else {
      // Error handling
      toast.error("Failed to create role. Please try again.")
    }
  } catch (error) {
    toast.error("An error occurred while creating the role.")
  }
}

/**
 * Handle role selection for copy from role
 */
export function handleCopyFromRoleChange(
  value: string,
  setCopyFromRole: (role: string) => void,
  addRoleSwitchToRole: (roleId: string) => void,
  addRoleSwitchToDefault: () => void
): void {
  setCopyFromRole(value)
  
  if (value) {
    // Switch to the selected role to show its features
    addRoleSwitchToRole(value)
  } else {
    // Reset to default unchecked state
    addRoleSwitchToDefault()
  }
}