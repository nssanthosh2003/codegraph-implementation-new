import { isFeatureMappingEnabled } from '@/shared/services/middleware/feature-mapping/utils/feature-mapping.utils';

describe('isFeatureMappingEnabled', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('returns false when NEXT_PUBLIC_FEATURE_MAPPING_FLAG is undefined', () => {
    delete process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG;
    expect(isFeatureMappingEnabled()).toBe(false);
  });

  it('returns true when NEXT_PUBLIC_FEATURE_MAPPING_FLAG is "true"', () => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'true';
    expect(isFeatureMappingEnabled()).toBe(true);
  });

  it('returns false when NEXT_PUBLIC_FEATURE_MAPPING_FLAG is "false"', () => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = 'false';
    expect(isFeatureMappingEnabled()).toBe(false);
  });

  it('returns false when NEXT_PUBLIC_FEATURE_MAPPING_FLAG is "1"', () => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = '1';
    expect(isFeatureMappingEnabled()).toBe(false);
  });

  it('returns false when NEXT_PUBLIC_FEATURE_MAPPING_FLAG is empty string', () => {
    process.env.NEXT_PUBLIC_FEATURE_MAPPING_FLAG = '';
    expect(isFeatureMappingEnabled()).toBe(false);
  });
});
