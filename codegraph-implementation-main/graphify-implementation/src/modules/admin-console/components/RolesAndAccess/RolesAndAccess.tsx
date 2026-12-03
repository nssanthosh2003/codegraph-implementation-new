
"use client"
import React, { useState, useEffect } from 'react'
import { useRolesAndAccess, useAddNewRole, useDeleteRole, useDeactivateRole } from '../../hooks/RolesAndAccess'
import { RoleFeatureGroup } from './RoleFeatureGroup'
import { FeatureTreeItem } from '../../model/featureMapping/featureMapping'
import { Role } from '../../model/RolesAndAccess/role'
import * as styles from './RolesAndAccess.css'
import { Button, SearchInput, Card, InputField, Checkbox, Icon } from '@nevioservicecenter/design-system'
import RoleDetailView from './RoleDetailView'
import { AddNewRoleView } from './AddNewRoleView'
import { ConfirmDialog } from './ConfirmDialog'
import { toast } from 'react-toastify'
import { 
  capitalizeRoleName, 
  needsReadMore, 
  toggleDescriptionInSet
} from '../../utils/RolesAndAccess'

interface RolesAndAccessProps {
  airlinecode: string
}

const RolesAndAccess: React.FC<RolesAndAccessProps> = ({ airlinecode }) => {
  const { roles, search, setSearch, loading, error, refetch } = useRolesAndAccess(airlinecode)
  const { deleteRole, loading: deleteLoading } = useDeleteRole()
  const { toggleRoleActive, loading: deactivateLoading } = useDeactivateRole()

  const [showAddNewRole, setShowAddNewRole] = useState(false)
  const [roleActiveState, setRoleActiveState] = useState<Map<string, boolean>>(new Map())
  const [roleName, setRoleName] = useState("")
  const [roleDescription, setRoleDescription] = useState("")
  const [copyFromRole, setCopyFromRole] = useState("")
  const [isExpandMode, setIsExpandMode] = useState(true)
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set())
  
  // Navigation state
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    message: string
    confirmLabel: string
    onConfirm: () => void
  }>({
    isOpen: false,
    message: '',
    confirmLabel: 'OK',
    onConfirm: () => {},
  })

  const closeConfirmDialog = () => setConfirmDialog(prev => ({ ...prev, isOpen: false }))
  const openConfirmDialog = (message: string, confirmLabel: string, onConfirm: () => void) => {
    setConfirmDialog({ isOpen: true, message, confirmLabel, onConfirm })
  }

  // USE SEPARATE ADD NEW ROLE HOOK (simple role selection)
  const {
    features: addRoleFeatures,
    availableRoles,
    selectedRole: addRoleSelectedRole,
    loading: addRoleIsLoading,
    error: addRoleError,
    hasUnsavedChanges: addRoleHasUnsavedChanges,
    searchQuery: addRoleSearchQuery,
    expandedItems: addRoleExpandedItems,
    setSearchQuery: setAddRoleSearchQuery,
    toggleFeatureState: addRoleToggleFeature,
    toggleExpanded: addRoleToggleExpanded,
    switchToRole: addRoleSwitchToRole,
    switchToDefault: addRoleSwitchToDefault,
    resetState: addRoleResetState,
    saveNewRole: addRoleSaveNewRole, // New save function
    saveLoading: addRoleSaveLoading, // Loading state
    saveError: addRoleSaveError,     // Error state
    clearChanges: addRoleClearChanges,
    getChangedFeatures: addRoleGetChangedFeatures
  } = useAddNewRole()

  // Reset form fields and hook state when entering Add New Role mode
  useEffect(() => {
    if (showAddNewRole) {
      // Reset form fields
      setRoleName("")
      setRoleDescription("")
      setCopyFromRole("")
      // Reset hook state (this will clear selected role and show unchecked features)
      addRoleResetState()
    }
  }, [showAddNewRole, addRoleResetState])

  // RolesAndAccess uses only getRoleFeatureMappingV2 API with 2-column layout

  // Handle action change for Add New Role (Show/Disable only)
  const handleAddRoleActionChange = (id: string, action: 'show' | 'disable', checked: boolean) => {
    // Find the feature to check if it has children for cascade
    const findFeatureById = (
      items: FeatureTreeItem[],
      targetId: string,
    ): FeatureTreeItem | null => {
      for (const item of items) {
        if (item.id === targetId) return item
        const found = findFeatureById(item.children, targetId)
        if (found) return found
      }
      return null
    }

    const feature = findFeatureById(addRoleFeatures, id)
    const cascadeToChildren = feature ? feature.children.length > 0 : false
    addRoleToggleFeature(id, action, checked, cascadeToChildren)
  }

  const handleRoleView = (role: Role) => {
    setSelectedRole(role)
  }

  const handleBackToRoles = () => {
    setSelectedRole(null)
  }

  const handleRoleDelete = (roleId: string, roleName: string) => {
    if (deleteLoading) return

    openConfirmDialog(
      `Are you sure you want to delete the role "${roleName}"? This action cannot be undone.`,
      'Delete',
      async () => {
        closeConfirmDialog()
        try {
          const result = await deleteRole(roleName)
          if (result.success) {
            toast.success(result.message || `Role "${roleName}" deleted successfully`)
            refetch()
          } else {
            toast.error(result.message || `Failed to delete role "${roleName}"`)
          }
        } catch (error) {
          toast.error(`Error deleting role "${roleName}"`)
        }
      }
    )
  }

  const getRoleIsActive = (role: { id: string; isActive?: boolean }): boolean => {
    if (roleActiveState.has(role.id)) {
      return roleActiveState.get(role.id)!
    }
    return role.isActive ?? true
  }

  const handleRoleDeactivate = (roleId: string, roleName: string, currentIsActive: boolean) => {
    if (deactivateLoading) return

    const nextIsActive = !currentIsActive
    const actionLabel = currentIsActive ? 'deactivate' : 'activate'
    const confirmLabel = currentIsActive ? 'Deactivate' : 'Activate'

    openConfirmDialog(
      `Are you sure you want to ${actionLabel} the role "${roleName}"?`,
      confirmLabel,
      async () => {
        closeConfirmDialog()
        try {
          const result = await toggleRoleActive(roleName, nextIsActive)
          if (result.success) {
            const returnedIsActive = result.isActive ?? nextIsActive
            setRoleActiveState(prev => new Map(prev).set(roleId, returnedIsActive))
            const successLabel = returnedIsActive ? 'activated' : 'deactivated'
            toast.success(result.message || `Role "${roleName}" ${successLabel} successfully`)
          } else {
            toast.error(result.message || `Failed to ${actionLabel} role "${roleName}"`)
          }
        } catch (deactivateError) {
          toast.error(`Error updating role "${roleName}" status`)
        }
      }
    )
  }

  const toggleDescriptionExpansion = (roleId: string) => {
    setExpandedDescriptions(prev => toggleDescriptionInSet(prev, roleId))
  }

  // If a role is selected, show the detail view
  if (selectedRole) {
    return (
      <RoleDetailView
        key={`role-detail-${selectedRole.id}-${selectedRole.title}`} // Force remount when role changes
        roleId={selectedRole.id}
        roleName={selectedRole.title}
        roleDescription={selectedRole.desc}
        airlinecode={airlinecode}
        isDefaultRole={selectedRole.isDefaultRole}
        onBack={handleBackToRoles}
      />
    )
  }

  return (
    <div className={styles.root}>
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        onConfirm={confirmDialog.onConfirm}
        onCancel={closeConfirmDialog}
      />
      {showAddNewRole ? (
        <AddNewRoleView
          roleName={roleName}
          setRoleName={setRoleName}
          roleDescription={roleDescription}
          setRoleDescription={setRoleDescription}
          copyFromRole={copyFromRole}
          setCopyFromRole={setCopyFromRole}
          setShowAddNewRole={setShowAddNewRole}
          addRoleFeatures={addRoleFeatures}
          availableRoles={availableRoles}
          addRoleIsLoading={addRoleIsLoading}
          addRoleError={addRoleError}
          addRoleSearchQuery={addRoleSearchQuery}
          addRoleExpandedItems={addRoleExpandedItems}
          setAddRoleSearchQuery={setAddRoleSearchQuery}
          handleAddRoleActionChange={handleAddRoleActionChange}
          addRoleToggleExpanded={addRoleToggleExpanded}
          addRoleSaveNewRole={addRoleSaveNewRole}
          addRoleSaveLoading={addRoleSaveLoading}
          addRoleSwitchToRole={addRoleSwitchToRole}
          addRoleSwitchToDefault={addRoleSwitchToDefault}
          isExpandMode={isExpandMode}
          setIsExpandMode={setIsExpandMode}
          refetch={refetch}
        />
      ) : (
        <>
      {/* Main Content */}
      <div className={styles.main}>
        {/* Header Row */}
        <div className={styles.headerRow}>
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>Roles and Access</h1>
            <div className={styles.subtitle}>{roles.length} Roles available</div>
          </div>
          <Button size="medium" variant="primary" onClick={() => setShowAddNewRole(true)} className={styles.addNewRoleButton} width="140px" height="32px">
            <div className={styles.addNewRoleButtonInner}>
              <Icon variant="add" size="small" color="#FFFFFF" width={14} height={14} />
              Add New Role
            </div>
          </Button>
        </div>

        {/* Search Input */}
        <div className={styles.searchSection}>
          <SearchInput
            onChange={setSearch}
            placeholder="Search Role"
            searchIcon
            iconSize="large"
            width="100%"
          />
        </div>

        {/* Scrollable Roles Section */}
        <div className={styles.rolesWrapper}>
          {/* Simple Roles Header */}
          <div className={styles.rolesHeader}>
            <h2 className={styles.rolesTitle}>Roles</h2>
          </div>

          {/* Scrollable Content with Roles Grid */}
          <div className={styles.content}>
            <div className={styles.grid}>
              {loading ? (
                <div className={styles.rolesGridLoading}>
                  Loading roles...
                </div>
              ) : error ? (
                <div className={styles.rolesGridError}>
                  Error loading roles. <button onClick={() => refetch()} className={styles.retryLink}>Retry</button>
                </div>
              ) : roles.length > 0 ? (
                [...roles].sort((a, b) => (b.isDefaultRole ? 1 : 0) - (a.isDefaultRole ? 1 : 0)).map((role) => {
                  const isExpanded = expandedDescriptions.has(role.id)
                  const showReadMore = needsReadMore(role.desc)
                  const isRoleActive = getRoleIsActive(role)
                  
                  return (
                    <Card
                      key={role.id}
                      variant="elevated"
                      size="medium"
                      className={styles.card}
                    >
                      <div className={styles.roleLabel}>
                        {role.isDefaultRole ? 'Default' : 'Added'}
                      </div>
                      <div className={styles.cardContent}>
                        <div className={styles.cardTitle}>{capitalizeRoleName(role.title)}</div>
                        {role.desc && (
                          <div>
                            <div className={isExpanded ? styles.cardDescExpanded : styles.cardDescCollapsed}>
                              {role.desc}
                              {/* {role.more && !showReadMore && (
                                <a href="#" className={styles.cardMore}>{role.more}</a>
                              )} */}
                            </div>
                            {showReadMore && (
                              <button 
                                className={styles.readMoreBtn}
                                onClick={() => toggleDescriptionExpansion(role.id)}
                              >
                                {isExpanded ? 'Read less' : 'Read more'}
                              </button>
                            )}
                            {/* {role.more && showReadMore && isExpanded && (
                              <a href="#" className={styles.cardMore}>{role.more}</a>
                            )} */}
                          </div>
                        )}
                      </div>
                      <div className={styles.cardButtonWrapper}>
                        <Button 
                          size="medium" 
                          variant="primary"
                          onClick={() => handleRoleView(role)}
                          width="70px"
                          height="24px"
                        >
                          View
                        </Button>
                        {!role.isDefaultRole && (
                          <>
                            <Button 
                              size="medium" 
                              variant="primary"
                              onClick={() => handleRoleDelete(role.id, role.title)}
                              width="78px"
                              height="24px"
                            >
                              Delete
                            </Button>
                            <Button 
                              size="medium" 
                              variant={isRoleActive ? 'secondary' : 'primary'}
                              disabled={deactivateLoading}
                              onClick={() => handleRoleDeactivate(role.id, role.title, isRoleActive)}
                            >
                              {deactivateLoading ? '...' : (isRoleActive ? 'Deactivate' : 'Activate')}
                            </Button>
                          </>
                        )}
                      </div>
                    </Card>
                  )
                })
              ) : (
                <div className={styles.rolesGridEmpty}>
                  {search ? 'No roles found matching your search.' : 'No roles available.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default RolesAndAccess;