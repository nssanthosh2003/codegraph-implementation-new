export function isFeatureMappingEnabled(): boolean {
    if (process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG === undefined) {
        return false;
    }

    // console.log('Feature Mapping Flag:', process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG);
    return process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG === 'true';
}