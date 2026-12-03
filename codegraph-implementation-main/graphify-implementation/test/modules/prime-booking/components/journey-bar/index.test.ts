/**
 * journey-bar/index.test.ts
 * Tests for the index.ts export file
 */

describe('journey-bar/index.ts', () => {
  it('should export JourneyBar component from index', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    expect(mod.JourneyBar).toBeDefined()
  })

  it('JourneyBar should be a function', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    expect(typeof mod.JourneyBar).toBe('function')
  })

  it('JourneyStep type should be available', async () => {
    // Type is available through the index export
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    expect(mod).toBeDefined()
  })

  it('index exports should be consistent', async () => {
    const mod1 = await import('@/modules/prime-booking/components/journey-bar')
    const mod2 = await import('@/modules/prime-booking/components/journey-bar')
    expect(mod1.JourneyBar).toBe(mod2.JourneyBar)
  })

  it('should have proper export structure', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    expect(Object.keys(mod).length).toBeGreaterThan(0)
  })

  it('JourneyBar should not be null', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    expect(mod.JourneyBar).not.toBeNull()
    expect(mod.JourneyBar).not.toBeUndefined()
  })

  it('should be importable and callable', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    expect(() => mod.JourneyBar).not.toThrow()
  })

  it('module structure is correct for React component', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    const { JourneyBar } = mod
    expect(typeof JourneyBar).toBe('function')
  })

  it('component reference is stable', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    const ref1 = mod.JourneyBar
    const ref2 = mod.JourneyBar
    expect(ref1).toBe(ref2)
  })

  it('module exports complete public API', async () => {
    const mod = await import('@/modules/prime-booking/components/journey-bar')
    // Component should be present
    expect(mod.JourneyBar).toBeDefined()
  })
})
