/**
 * Custom assertion helpers and matchers for admin-console testing
 * Extended Jest matchers for common test scenarios
 */

import { expect } from '@jest/globals'

/**
 * Assert that a value is a valid role ID
 */
export function expectValidRoleId(value: string) {
  expect(value).toBeTruthy()
  expect(typeof value).toBe('string')
  expect(value.length).toBeGreaterThan(0)
}

/**
 * Assert that an object has required role properties
 */
export function expectValidRole(role: any) {
  expect(role).toHaveProperty('id')
  expect(role).toHaveProperty('name')
  expect(role).toHaveProperty('title')
  expect(role).toHaveProperty('desc')
  expect(role).toHaveProperty('isDefaultRole')
  expect(typeof role.id).toBe('string')
  expect(typeof role.name).toBe('string')
  expect(typeof role.title).toBe('string')
  expect(typeof role.desc).toBe('string')
  expect(typeof role.isDefaultRole).toBe('boolean')
}

/**
 * Assert that an object has required feature tree item properties
 */
export function expectValidFeatureTreeItem(item: any) {
  expect(item).toHaveProperty('id')
  expect(item).toHaveProperty('name')
  expect(item).toHaveProperty('path')
  expect(item).toHaveProperty('status')
  expect(item).toHaveProperty('type')
  expect(item).toHaveProperty('children')
  expect(item).toHaveProperty('depth')
  expect(item).toHaveProperty('uiId')
  expect(Array.isArray(item.children)).toBe(true)
}

/**
 * Assert that a function was called with partial match
 */
export function expectCalledWithPartial(mockFn: jest.Mock, expectedPartial: any) {
  expect(mockFn).toHaveBeenCalled()
  const calls = mockFn.mock.calls
  const matchingCall = calls.some((call) => {
    const arg = call[0]
    return Object.keys(expectedPartial).every((key) => arg[key] === expectedPartial[key])
  })
  expect(matchingCall).toBe(true)
}

/**
 * Assert that an array is sorted alphabetically by a property
 */
export function expectSortedAlphabetically<T>(array: T[], property: keyof T) {
  const sorted = [...array].sort((a, b) => {
    const aValue = String(a[property])
    const bValue = String(b[property])
    return aValue.localeCompare(bValue)
  })
  expect(array).toEqual(sorted)
}

/**
 * Assert that an array contains items with specific property values
 */
export function expectArrayContainsItems<T>(
  array: T[],
  property: keyof T,
  values: any[]
) {
  values.forEach((value) => {
    const found = array.some((item) => item[property] === value)
    expect(found).toBe(true)
  })
}

/**
 * Assert that a mock function was called exactly once with specific args
 */
export function expectCalledOnceWith(mockFn: jest.Mock, ...args: any[]) {
  expect(mockFn).toHaveBeenCalledTimes(1)
  expect(mockFn).toHaveBeenCalledWith(...args)
}
