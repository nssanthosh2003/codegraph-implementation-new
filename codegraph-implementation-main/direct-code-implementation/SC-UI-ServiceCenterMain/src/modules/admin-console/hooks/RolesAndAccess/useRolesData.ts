import { useState, useMemo } from 'react'
import { useGetRoleFeatureMapping } from 'src/shared/services/appconfig/FeatureMapping/useFeatureMapping'
import { Role } from '../../model/RolesAndAccess/role'
import { transformApiRoleToRole } from '../../utils/RolesAndAccess'

export function useRolesAndAccess(airlinecode?: string) {
  const [search, setSearch] = useState('')

  // Fetch roles from API
  const { data, loading, error, refetch } = useGetRoleFeatureMapping({
    isAdminPanelRequest: true,
    withDefaultRulesApplied: false
  })

  // Transform API data to Role format
  const apiRoles = useMemo(() => {
    if (!data?.getRoleFeatureMappingV2?.featureMapping) return []
    
    return data.getRoleFeatureMappingV2.featureMapping.map(roleMapping => transformApiRoleToRole(roleMapping))
  }, [data])

  const roles = useMemo(() => {
    const rolesToFilter = apiRoles.length > 0 ? apiRoles : []
    
    if (!search) return rolesToFilter
    return rolesToFilter.filter(role =>
      role.title.toLowerCase().includes(search.toLowerCase())
    )
  }, [search, apiRoles])

  return {
    roles,
    search,
    setSearch,
    loading,
    error,
    refetch
  }
}