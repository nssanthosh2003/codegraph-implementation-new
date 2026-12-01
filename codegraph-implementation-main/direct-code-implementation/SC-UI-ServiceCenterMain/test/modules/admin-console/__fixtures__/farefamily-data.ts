/**
 * Test fixtures for Fare Family module
 * Contains mock data for fare families and cabin types
 */

export const mockFareFamily = {
  __typename: 'FareFamily',
  code: 'ECONOMY',
  name: 'Economy Class',
  description: 'Standard economy seating',
  cabinType: 'Y',
  isActive: true,
  priority: 1,
}

export const mockFareFamilies = [
  {
    __typename: 'FareFamily',
    code: 'ECONOMY',
    name: 'Economy Class',
    description: 'Standard economy seating',
    cabinType: 'Y',
    isActive: true,
    priority: 1,
  },
  {
    __typename: 'FareFamily',
    code: 'PREMIUM_ECONOMY',
    name: 'Premium Economy',
    description: 'Enhanced economy experience',
    cabinType: 'W',
    isActive: true,
    priority: 2,
  },
  {
    __typename: 'FareFamily',
    code: 'BUSINESS',
    name: 'Business Class',
    description: 'Business class seating',
    cabinType: 'C',
    isActive: true,
    priority: 3,
  },
  {
    __typename: 'FareFamily',
    code: 'FIRST',
    name: 'First Class',
    description: 'First class luxury',
    cabinType: 'F',
    isActive: true,
    priority: 4,
  },
]

export const mockCabinTypes = [
  {
    __typename: 'CabinType',
    code: 'Y',
    name: 'Economy',
    description: 'Economy cabin',
  },
  {
    __typename: 'CabinType',
    code: 'W',
    name: 'Premium Economy',
    description: 'Premium economy cabin',
  },
  {
    __typename: 'CabinType',
    code: 'C',
    name: 'Business',
    description: 'Business cabin',
  },
  {
    __typename: 'CabinType',
    code: 'F',
    name: 'First',
    description: 'First class cabin',
  },
]
