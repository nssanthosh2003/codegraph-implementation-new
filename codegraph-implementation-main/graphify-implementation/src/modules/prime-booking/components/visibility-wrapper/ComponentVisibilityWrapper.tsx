"use client"

import React from 'react'
import { useGlobalStore } from '@/common/store/globalStore'
import { fieldMiddleWare } from '@/shared/services/middleware/feature-mapping/field.middleware'
import { componentMiddleWare } from '@/shared/services/middleware/feature-mapping/component.middleware'
import { evaluateFieldPermission, isFieldVisible, isFieldEnabled } from '@/shared/services/appconfig/Permissions'
import { useLazySubPermission } from '@/shared/hooks/useLazySubPermission'
import { ComponentVisibilityWrapperProps } from './component.props'
import * as styles from './ComponentVisibilityWrapper.css'
import UI_KEY_Translation from '@/ui-key-translation.json'

interface MappingComponent {
    fields?: Record<string, unknown>
}

interface MappingFeature {
    components?: Record<string, MappingComponent>
}

function resolveMappingIds(
    featureMapping: { features?: Record<string, MappingFeature> } | null,
    featureUI_ID: string,
    componentUI_ID: string | undefined,
    fieldUI_ID?: string,
) {
    if (!componentUI_ID) {
        return { componentUIID: componentUI_ID, fieldUIID: fieldUI_ID }
    }

    const components = featureMapping?.features?.[featureUI_ID]?.components
    const componentCandidates = [
        componentUI_ID,
        componentUI_ID.replace(/^create_order\./, 'manage_order.'),
    ]
    const componentUIID = componentCandidates.find((candidate) => components?.[candidate]) ?? componentUI_ID

    if (!fieldUI_ID || !components) {
        return { componentUIID, fieldUIID: fieldUI_ID }
    }

    const component = components[componentUIID]
    const fieldCandidates = [
        fieldUI_ID,
        fieldUI_ID.replace(/^create_order\./, 'manage_order.'),
    ]
    const directFieldUIID = fieldCandidates.find((candidate) => component?.fields?.[candidate])
    if (directFieldUIID) {
        return { componentUIID, fieldUIID: directFieldUIID }
    }

    const fieldName = fieldUI_ID.split('.').pop()
    if (!fieldName) {
        return { componentUIID, fieldUIID: fieldUI_ID }
    }

    for (const [candidateComponentUIID, candidateComponent] of Object.entries(components)) {
        const matchingFieldUIID = Object.keys(candidateComponent.fields ?? {}).find(
            (candidateFieldUIID) => candidateFieldUIID.split('.').pop() === fieldName,
        )
        if (matchingFieldUIID) {
            return { componentUIID: candidateComponentUIID, fieldUIID: matchingFieldUIID }
        }
    }

    return { componentUIID, fieldUIID: fieldUI_ID }
}

/**
 * Helper function: Resolve permission path with parent fallback
 * If exact path not found, walks up the hierarchy checking parent paths
 * 
 * Example: "create_order.flight_search.origin"
 *   → Check "create_order.flight_search.origin" (not found)
 *   → Check "create_order.flight_search" (not found)
 *   → Check "create_order" (found! return this)
 * 
 * Returns the path that exists in permissionsMap, or null if none found
 */
function getPermissionPathWithParentFallback(
    permissionPath: string,
    permissionsMap: Record<string, any>
): string | null {
    // First check exact path
    if (permissionsMap[permissionPath]) {
        return permissionPath
    }

    // Walk up the hierarchy by removing last dot-separated segment
    const parts = permissionPath.split('.')
    for (let i = parts.length - 1; i > 0; i--) {
        const parentPath = parts.slice(0, i).join('.')
        if (permissionsMap[parentPath]) {
           
            return parentPath
        }
    }

    // No parent found
    return null
}

function getPermissionScope(
    permissionPath: string | undefined,
    currentScope: string,
    allPermissions: Record<string, { fieldPermissions?: Record<string, any> }>,
    mappings: Record<string, string>,
    mainRoles: string[],
): { scope?: string; permissionName?: string } {
    if (!permissionPath) return {}

    const candidateMaps = [
        allPermissions[currentScope]?.fieldPermissions,
        allPermissions['']?.fieldPermissions,
    ]

    for (const permissions of Object.values(allPermissions)) {
        if (permissions?.fieldPermissions && !candidateMaps.includes(permissions.fieldPermissions)) {
            candidateMaps.push(permissions.fieldPermissions)
        }
    }

    let bestMatch: { permissions: Record<string, any>; resolvedPath: string } | undefined
    for (const permissions of candidateMaps) {
        const resolvedPath = getPermissionPathWithParentFallback(permissionPath, permissions || {})
        if (!resolvedPath) continue

        if (!bestMatch || resolvedPath.split('.').length > bestMatch.resolvedPath.split('.').length) {
            bestMatch = { permissions: permissions || {}, resolvedPath }
        }
    }

    const permissionName = bestMatch?.permissions[bestMatch.resolvedPath]?.permissionName
    if (!permissionName || permissionName === 'DEFAULT') return {}

    const normalizedPermission = permissionName.toUpperCase()
    const isMainPermission = mainRoles.some((role) => {
        const normalizedRole = role.toUpperCase()
        return normalizedRole === normalizedPermission ||
            normalizedRole.startsWith(`${normalizedPermission}@`)
    })
    if (isMainPermission) return {}

        const mapping = Object.entries(mappings).find(([appName]) =>
            appName.toUpperCase() === permissionName.toUpperCase(),
        )
        if (mapping) {
            const hasParentApplicationRole = Object.entries(mappings)
                .filter(([, mappedScope]) => mappedScope === mapping[1])
                .some(([appName]) => mainRoles.some((role) => {
                    const normalizedRole = role.toUpperCase()
                    const normalizedApp = appName.toUpperCase()
                    return normalizedRole === normalizedApp ||
                        normalizedRole.startsWith(`${normalizedApp}@`)
                }))

            // A mapped sub-scope may only be requested when the session grants
            // at least one parent application that owns that scope. This avoids
            // requesting servicing/prime-booking scopes for external-link users.
            return hasParentApplicationRole
                ? { scope: mapping[1], permissionName }
                : {}
        }

        return { scope: mapping?.[1], permissionName }
}

export function ComponentVisibilityWrapper({
    children,
    type,
    featureUI_ID,
    componentUI_ID,
    fieldUI_ID,
    defaultVisible = true,
    defaultEnable = true
}: ComponentVisibilityWrapperProps) {
    // Get both feature mapping AND field permissions states
    const featureMapping = useGlobalStore(state => state.featureMapping)
    const isFeatureMappingLoaded = useGlobalStore(state => state.isFeatureMappingLoaded)
    const allFieldPermissions = useGlobalStore(state => state.fieldPermissions)
    const requiredFields = useGlobalStore(state => state.requiredFields)
    const currentRequestScope = useGlobalStore(state => state.currentRequestScope)
    const isFieldPermissionsLoaded = useGlobalStore(state => state.isFieldPermissionsLoaded)
    const userRoles = useGlobalStore(state => state.userRoles)
    const subAppMappings = useGlobalStore(state => state.subAppMappings)

    // Get permissions for the current scope
    const scopedFieldPermissions = allFieldPermissions[currentRequestScope]
    
    // Get main permissions (always needed for top-level component checks)
    const mainPermissions = allFieldPermissions['']
    const mappingIds = featureUI_ID === UI_KEY_Translation.features.manageOrder
        ? resolveMappingIds(
            featureMapping as { features?: Record<string, MappingFeature> } | null,
            featureUI_ID,
            componentUI_ID,
            fieldUI_ID,
        )
        : { componentUIID: componentUI_ID, fieldUIID: fieldUI_ID }
    const mappedComponentUI_ID = mappingIds.componentUIID
    const mappedFieldUI_ID = mappingIds.fieldUIID
    const permissionPath = type === 'field' ? mappedFieldUI_ID : mappedComponentUI_ID
    const { scope: permissionScope, permissionName } = getPermissionScope(
        permissionPath,
        currentRequestScope,
        allFieldPermissions,
        subAppMappings,
        userRoles,
    )

    useLazySubPermission(permissionScope, permissionName, userRoles)

    // Determine visibility based on type and middleware
    const isVisible = (() => {
        // Priority 1: Check field/component permissions from API (NEW - takes precedence)
        // Once fieldPermissions are loaded, NEVER fall back to featureMapping
        if (isFieldPermissionsLoaded) {
            if (scopedFieldPermissions?.fieldPermissions || mainPermissions?.fieldPermissions) {
                let permissionToCheck: string | undefined
                let permissionsMapToUse: Record<string, any> | undefined
                let matchedScopeVar: string | undefined = undefined

                if (type === 'field' && fieldUI_ID) {
                    // fieldUI_ID is ALREADY the fully-translated dot-path (e.g. "create_order.flight_search.passenger_discount_code")
                    // Do NOT re-translate via UI_KEY_Translation.fields — that map is keyed by camelCase
                    // identifiers (e.g. "passengerDiscountCode"), not by the path itself, so re-lookup always fails.
                    permissionToCheck = fieldUI_ID

                    // Build candidate permission maps to search across:
                    // 1) scoped map (currentRequestScope)
                    // 2) main permissions ('')
                    // 3) any other loaded scopes (to ensure we respect scope-specific overrides)
                    const candidates: Array<{ map: Record<string, any> | undefined; scopeKey: string } > = []
                    if (scopedFieldPermissions?.fieldPermissions) candidates.push({ map: scopedFieldPermissions.fieldPermissions, scopeKey: currentRequestScope })
                    if (mainPermissions?.fieldPermissions) candidates.push({ map: mainPermissions.fieldPermissions, scopeKey: '' })
                    // Include all other scopes
                    for (const [scopeKey, perms] of Object.entries(allFieldPermissions)) {
                        if (!perms || !perms.fieldPermissions) continue
                        // Avoid duplicates
                        if (scopeKey === currentRequestScope || scopeKey === '') continue
                        candidates.push({ map: perms.fieldPermissions, scopeKey })
                    }

                    // Find the best (most specific) resolved path among candidates
                    let bestResolved: { resolvedPath: string; map: Record<string, any> | undefined; scopeKey: string } | null = null
                    let matchedScopeVar: string | undefined = undefined
                    for (const candidate of candidates) {
                        const resolved = getPermissionPathWithParentFallback(permissionToCheck, candidate.map || {})
                        if (resolved) {
                            if (!bestResolved || resolved.split('.').length > bestResolved.resolvedPath.split('.').length) {
                                bestResolved = { resolvedPath: resolved, map: candidate.map, scopeKey: candidate.scopeKey }
                            }
                        }
                    }

                    if (bestResolved) {
                        permissionsMapToUse = bestResolved.map
                        // record matched scope in local variable (do NOT mutate the permissions map)
                        matchedScopeVar = bestResolved.scopeKey || undefined
                    } else {
                        permissionsMapToUse = scopedFieldPermissions?.fieldPermissions
                    }
                } else if (type === 'component' && componentUI_ID) {
                    // componentUI_ID is ALREADY the fully-translated dot-path (e.g. "create_order", "create_order.flight_search")
                    permissionToCheck = componentUI_ID
                    
                    // Use main permissions for top-level, current scope for nested
                    if (!componentUI_ID.includes('.')) {
                        // Top-level: manage_order, create_order, etc. → check in main permissions
                        permissionsMapToUse = mainPermissions?.fieldPermissions
                    } else {
                        // Nested permissions may be stored in a loaded scope different from
                        // currentRequestScope (for example, create_order in NSCUI_PRME).
                        const candidateMaps = [
                            scopedFieldPermissions?.fieldPermissions,
                            mainPermissions?.fieldPermissions,
                            ...Object.values(allFieldPermissions).map((permissions) => permissions?.fieldPermissions),
                        ].filter((permissions): permissions is Record<string, any> => Boolean(permissions))

                        permissionsMapToUse = candidateMaps
                            .filter((permissions) => getPermissionPathWithParentFallback(permissionToCheck!, permissions))
                            .sort((left, right) => {
                                const leftPath = getPermissionPathWithParentFallback(permissionToCheck!, left) ?? ''
                                const rightPath = getPermissionPathWithParentFallback(permissionToCheck!, right) ?? ''
                                return rightPath.split('.').length - leftPath.split('.').length
                            })[0]
                    }
                }

                if (permissionToCheck && permissionsMapToUse) {
                    // Check exact path first, then parent paths (cascading)
                    const resolvedPath = getPermissionPathWithParentFallback(
                        permissionToCheck,
                        permissionsMapToUse
                    )
                    
                        if (resolvedPath) {
                            // If the permissions map came from a specific scope, log it
                            const matchedScope = typeof matchedScopeVar !== 'undefined' ? matchedScopeVar : undefined
                            if (matchedScope !== undefined) {
                               
                            }
                        // Log the raw permission object for debugging differences between users
                        try {
                            const rawPermission = permissionsMapToUse[resolvedPath]
                            
                        } catch (err) {
                            console.warn('⚠️ Could not read raw permission object for', resolvedPath, err)
                        }

                        // Evaluate permission and check if visible
                        const permissionAction = evaluateFieldPermission(
                            resolvedPath,
                            userRoles,
                            permissionsMapToUse,
                            requiredFields
                        ).action

                        // 'disable' means visible but not interactive - never hide for this action.
                        // (isEnabled below handles rendering it in the disabled/grayed state.)
                        if (permissionAction === 'disable') {
                            
                            return true
                        }

                        // If permission says 'hide', definitely hide it
                        if (permissionAction === 'hide') {
                            
                            return false
                        }
                        
                        // If permission says show/enable/etc., use it
                        if (['show', 'enable', 'required', 'optional'].includes(permissionAction)) {
                           
                            return true
                        }
                    }
                }
            }
            
            // If fieldPermissions loaded but permission not found → use default
            return defaultVisible
        }

        // Priority 2: Fall back to feature mapping ONLY if fieldPermissions never loaded
        if (!featureMapping || !isFeatureMappingLoaded) {
             return defaultVisible
        }

        if (type === 'field') {
            if (!mappedComponentUI_ID || !mappedFieldUI_ID) return defaultVisible
            return fieldMiddleWare.isVisible(featureUI_ID, mappedComponentUI_ID, mappedFieldUI_ID, defaultVisible)
        }

        if (type === 'component') {
            if (!mappedComponentUI_ID) return defaultVisible
            return componentMiddleWare.isVisible(featureUI_ID, mappedComponentUI_ID, defaultVisible)
        }

        return defaultVisible
    })()

    // Determine enabled state based on type and middleware
    const isEnabled = (() => {
        // Priority 1: Check field/component permissions from API (NEW - takes precedence)
        // Once fieldPermissions are loaded, NEVER fall back to featureMapping
        if (isFieldPermissionsLoaded) {
            if (scopedFieldPermissions?.fieldPermissions || mainPermissions?.fieldPermissions) {
                let permissionToCheck: string | undefined
                let permissionsMapToUse: Record<string, any> | undefined

                if (type === 'field' && fieldUI_ID) {
                    // fieldUI_ID is ALREADY the fully-translated dot-path — do not re-translate (see isVisible above)
                    permissionToCheck = fieldUI_ID
                    const candidateMaps = [
                        scopedFieldPermissions?.fieldPermissions,
                        mainPermissions?.fieldPermissions,
                        ...Object.values(allFieldPermissions).map((permissions) => permissions?.fieldPermissions),
                    ].filter((permissions): permissions is Record<string, any> => Boolean(permissions))

                    permissionsMapToUse = candidateMaps
                        .filter((permissions) => getPermissionPathWithParentFallback(permissionToCheck!, permissions))
                        .sort((left, right) => {
                            const leftPath = getPermissionPathWithParentFallback(permissionToCheck!, left) ?? ''
                            const rightPath = getPermissionPathWithParentFallback(permissionToCheck!, right) ?? ''
                            return rightPath.split('.').length - leftPath.split('.').length
                        })[0]
                } else if (type === 'component' && componentUI_ID) {
                    // componentUI_ID is ALREADY the fully-translated dot-path — do not re-translate (see isVisible above)
                    permissionToCheck = componentUI_ID
                    
                    // Use main permissions for top-level, current scope for nested
                    if (!componentUI_ID.includes('.')) {
                        // Top-level: manage_order, create_order, etc. → check in main permissions
                        permissionsMapToUse = mainPermissions?.fieldPermissions
                    } else {
                        // Nested permissions may be stored in a loaded scope different from
                        // currentRequestScope (for example, create_order in NSCUI_PRME).
                        const candidateMaps = [
                            scopedFieldPermissions?.fieldPermissions,
                            mainPermissions?.fieldPermissions,
                            ...Object.values(allFieldPermissions).map((permissions) => permissions?.fieldPermissions),
                        ].filter((permissions): permissions is Record<string, any> => Boolean(permissions))

                        permissionsMapToUse = candidateMaps
                            .filter((permissions) => getPermissionPathWithParentFallback(permissionToCheck!, permissions))
                            .sort((left, right) => {
                                const leftPath = getPermissionPathWithParentFallback(permissionToCheck!, left) ?? ''
                                const rightPath = getPermissionPathWithParentFallback(permissionToCheck!, right) ?? ''
                                return rightPath.split('.').length - leftPath.split('.').length
                            })[0]
                    }
                }

                if (permissionToCheck && permissionsMapToUse) {
                    // Check exact path first, then parent paths (cascading)
                    const resolvedPath = getPermissionPathWithParentFallback(
                        permissionToCheck,
                        permissionsMapToUse
                    )
                    
                    if (resolvedPath) {
                        // Evaluate permission and check if enabled
                        const permissionAction = evaluateFieldPermission(
                            resolvedPath,
                            userRoles,
                            permissionsMapToUse,
                            requiredFields
                        ).action
                        
                        // Field is disabled if action is 'disable' or 'hide'
                        if (permissionAction === 'disable' || permissionAction === 'hide') {
                            return false
                        }
                        // If permission says enable/show/required, use it as enabled
                        if (['show', 'enable', 'required'].includes(permissionAction)) {
                            return true
                        }
                    }
                }
            }
            
            // If fieldPermissions loaded but permission not found → default based on type
            return defaultEnable
        }

        // Priority 2: Fall back to feature mapping ONLY if fieldPermissions never loaded
        if (!featureMapping || !isFeatureMappingLoaded) {
            return defaultEnable
        }

        if (type === 'field') {
            if (!mappedComponentUI_ID || !mappedFieldUI_ID) return defaultEnable
            return fieldMiddleWare.isEnabled(featureUI_ID, mappedComponentUI_ID, mappedFieldUI_ID, defaultEnable)
        }

        if (type === 'component') {
            if (!mappedComponentUI_ID) return defaultEnable
            return componentMiddleWare.isEnabled(featureUI_ID, mappedComponentUI_ID, defaultEnable)
        }

        return defaultEnable
    })()

    // Don't render anything if not visible
    if (!isVisible) {
        return null
    }

    // Handle click prevention for disabled elements (capture phase to intercept before button handlers)
    const handleDisabledClick = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
    }

    // If disabled, apply disabled styling (tooltip handled via CSS)
    if (!isEnabled) {
        const disabledClassName = type === 'component' 
            ? styles.disabledComponent 
            : styles.disabledField

        return (
            <div 
                className={disabledClassName}
                aria-disabled="true"
                onClickCapture={handleDisabledClick}
                onMouseDownCapture={handleDisabledClick}
                onPointerDownCapture={handleDisabledClick}
            >
                {children}
            </div>
        )
    }

    // If enabled, render with transparent wrapper
    return (
        <div className={styles.visibilityWrapper({ disabled: false })}>
            {children}
        </div>
    )
}

export default ComponentVisibilityWrapper;
