import { client } from "@/shared/services/appconfig/client"
import { GET_FEATURE_MAPPING } from "@/shared/services/appconfig/FeatureMapping/graphql"

export const testFeatureMapping = async () => {
  try {
    const result = await client.query({
      query: GET_FEATURE_MAPPING,
      variables: { role: null }
    })
    
    return result
  } catch (error) {
    console.error('❌ Feature Mapping Test Error:', error)
    throw error
  }
}