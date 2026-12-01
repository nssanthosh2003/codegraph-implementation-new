/**
 * Passenger Form Utility Functions
 * 
 * Contains utility functions for form field processing
 */

/**
 * Creates test ID for form fields
 * @param prefix - The test ID prefix
 * @param passengerId - The passenger ID
 * @returns The formatted test ID
 */
export function getTestId(prefix: string, passengerId: number): string {
  return `${prefix}_${passengerId}`
}