import {
  mapManageOrderPassengers,
  mapManageOrderSinglePassenger,
  mapManageOrderPrimaryContact,
} from '@/modules/prime-booking/components/manage-order/models/mappers/passengerMapper';

const mockAdultPassenger = {
  id: 'PAX1',
  passengerTypeCode: 'ADT',
  identityDetails: {
    title: 'MR',
    firstName: 'John',
    lastName: 'Doe',
  },
  contactDetails: {
    address: [
      {
        isPrimary: true,
        streetAddress: '123 Main St',
        city: 'Helsinki',
        stateProvince: 'Uusimaa',
        postalCode: '00100',
        country: 'FI',
      },
    ],
    mobile: [{ isPrimary: true, number: '+358401234567' }],
    email: [{ isPrimary: true, emailAddress: 'JOHN.DOE@EXAMPLE.COM' }],
  },
};

const mockChildPassenger = {
  id: 'PAX2',
  passengerTypeCode: 'CHD',
  identityDetails: {
    title: 'MISS',
    firstName: 'Jane',
    lastName: 'Doe',
  },
  contactDetails: null,
};

describe('mapManageOrderPassengers', () => {
  it('maps multiple passengers into a record keyed by id', () => {
    const result = mapManageOrderPassengers([mockAdultPassenger, mockChildPassenger]);
    expect(result['PAX1']).toBeDefined();
    expect(result['PAX2']).toBeDefined();
  });

  it('returns empty object for empty array', () => {
    expect(mapManageOrderPassengers([])).toEqual({});
  });

  it('returns empty object for non-array input', () => {
    expect(mapManageOrderPassengers(null as any)).toEqual({});
    expect(mapManageOrderPassengers(undefined as any)).toEqual({});
  });

  it('skips passengers without an id', () => {
    const result = mapManageOrderPassengers([{ passengerTypeCode: 'ADT', identityDetails: {} }]);
    expect(Object.keys(result)).toHaveLength(0);
  });

  it('maps title, firstName, lastName, type correctly', () => {
    const result = mapManageOrderPassengers([mockAdultPassenger]);
    expect(result['PAX1'].firstName).toBe('John');
    expect(result['PAX1'].lastName).toBe('Doe');
    expect(result['PAX1'].type).toBe('ADT');
    expect(result['PAX1'].title).toBe('Mr.');
  });
});

describe('mapManageOrderSinglePassenger', () => {
  it('maps passenger with identity details', () => {
    const result = mapManageOrderSinglePassenger(mockAdultPassenger);
    expect(result.title).toBe('Mr.');
    expect(result.firstName).toBe('John');
    expect(result.lastName).toBe('Doe');
    expect(result.type).toBe('ADT');
  });

  it('maps MISS title correctly', () => {
    const result = mapManageOrderSinglePassenger(mockChildPassenger);
    expect(result.title).toBe('Miss');
  });

  it('returns empty passenger object for null input', () => {
    const result = mapManageOrderSinglePassenger(null);
    expect(result).toEqual({ title: '', firstName: '', lastName: '', type: '' });
  });

  it('handles missing identityDetails', () => {
    const result = mapManageOrderSinglePassenger({ passengerTypeCode: 'ADT' });
    expect(result.firstName).toBe('');
    expect(result.lastName).toBe('');
    expect(result.type).toBe('ADT');
  });
});

describe('mapManageOrderPrimaryContact', () => {
  it('maps primary contact from ADT passenger', () => {
    const result = mapManageOrderPrimaryContact({ passengers: [mockAdultPassenger] });
    expect(result).not.toBeNull();
    expect(result!.name.firstName).toBe('John');
    expect(result!.name.lastName).toBe('Doe');
    expect(result!.mobile).toBe('+358401234567');
    expect(result!.mail).toBe('john.doe@example.com');
  });

  it('includes address components in contact', () => {
    const result = mapManageOrderPrimaryContact({ passengers: [mockAdultPassenger] });
    expect(result!.address).toContain('123 Main St');
    expect(result!.address).toContain('Helsinki');
  });

  it('returns null when no ADT passenger found', () => {
    const result = mapManageOrderPrimaryContact({ passengers: [mockChildPassenger] });
    expect(result).toBeNull();
  });

  it('returns null when passengers array is empty', () => {
    const result = mapManageOrderPrimaryContact({ passengers: [] });
    expect(result).toBeNull();
  });

  it('returns null when passengers is null', () => {
    const result = mapManageOrderPrimaryContact({ passengers: null });
    expect(result).toBeNull();
  });

  it('handles ADT passenger with no contactDetails', () => {
    const passenger = { ...mockAdultPassenger, contactDetails: null };
    const result = mapManageOrderPrimaryContact({ passengers: [passenger] });
    expect(result).not.toBeNull();
    expect(result!.address).toBe('');
    expect(result!.mobile).toBe('');
    expect(result!.mail).toBe('');
  });

  it('handles empty address array', () => {
    const passenger = {
      ...mockAdultPassenger,
      contactDetails: { ...mockAdultPassenger.contactDetails, address: [] },
    };
    const result = mapManageOrderPrimaryContact({ passengers: [passenger] });
    expect(result!.address).toBe('');
  });

  it('handles empty mobile array', () => {
    const passenger = {
      ...mockAdultPassenger,
      contactDetails: { ...mockAdultPassenger.contactDetails, mobile: [] },
    };
    const result = mapManageOrderPrimaryContact({ passengers: [passenger] });
    expect(result!.mobile).toBe('');
  });

  it('handles empty email array', () => {
    const passenger = {
      ...mockAdultPassenger,
      contactDetails: { ...mockAdultPassenger.contactDetails, email: [] },
    };
    const result = mapManageOrderPrimaryContact({ passengers: [passenger] });
    expect(result!.mail).toBe('');
  });

  it('uses first item when no primary flagged in address', () => {
    const passenger = {
      ...mockAdultPassenger,
      contactDetails: {
        address: [{ streetAddress: '456 Other St', city: 'Tampere', country: 'FI' }],
        mobile: [],
        email: [],
      },
    };
    const result = mapManageOrderPrimaryContact({ passengers: [passenger] });
    expect(result!.address).toContain('456 Other St');
  });
});
