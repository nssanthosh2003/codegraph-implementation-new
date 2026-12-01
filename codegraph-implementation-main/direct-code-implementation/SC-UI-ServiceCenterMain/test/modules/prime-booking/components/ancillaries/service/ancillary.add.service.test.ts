import { addServicesCatalogue } from '@/modules/prime-booking/components/ancillaries/service/ancillary.add.service';
import { addServiceService } from '@/shared/services/addService/addServiceService';

jest.mock('@/shared/services/addService/addServiceService');

const mockAddService = addServiceService as jest.Mocked<typeof addServiceService>;

const buildService = (overrides: any = {}) => ({
  id: 'SKU1', passengerId: 'P1', flightId: 'F1', boundIndex: 0,
  name: 'Hot Meal', serviceCategory: 'Hot Meals', type: 'Meals',
  unitCapping: 2, serviceCapping: 1, oncePerPassengerPerFlight: false,
  quantity: 1, price: 25, quota: 10,
  ...overrides,
});

afterEach(() => jest.clearAllMocks());

describe('addServicesCatalogue', () => {

  it('returns undefined without calling API when services is empty', async () => {
    const result = await addServicesCatalogue('CKO123', []);
    expect(mockAddService.addService).not.toHaveBeenCalled();
    expect(result).toBeUndefined();
  });

  it('returns undefined without calling API when services is null', async () => {
    const result = await addServicesCatalogue('CKO123', null as any);
    expect(mockAddService.addService).not.toHaveBeenCalled();
    expect(result).toBeUndefined();
  });

  it('calls addService with correctly transformed ServicesInput', async () => {
    mockAddService.addService.mockResolvedValue({} as any);
    await addServicesCatalogue('CKO123', [buildService()]);

    expect(mockAddService.addService).toHaveBeenCalledWith({
      checkoutId: 'CKO123',
      traveller: [
        {
          id: 'P1',
          services: [{ id: 'SKU1', quantity: 1, inputs: undefined }],
        },
      ],
    });
  });

  it('groups services by passengerId into separate traveller entries', async () => {
    mockAddService.addService.mockResolvedValue({} as any);
    const services = [
      buildService({ id: 'SKU1', passengerId: 'P1' }),
      buildService({ id: 'SKU2', passengerId: 'P2' }),
    ];
    await addServicesCatalogue('CKO123', services);

    const call = mockAddService.addService.mock.calls[0][0];
    expect(call.traveller).toHaveLength(2);
    expect(call.traveller.find((t: any) => t.id === 'P1').services).toHaveLength(1);
    expect(call.traveller.find((t: any) => t.id === 'P2').services).toHaveLength(1);
  });

  it('groups multiple services for the same passenger into one traveller entry', async () => {
    mockAddService.addService.mockResolvedValue({} as any);
    const services = [
      buildService({ id: 'SKU1', passengerId: 'P1' }),
      buildService({ id: 'SKU2', passengerId: 'P1' }),
    ];
    await addServicesCatalogue('CKO123', services);

    const call = mockAddService.addService.mock.calls[0][0];
    expect(call.traveller).toHaveLength(1);
    expect(call.traveller[0].services).toHaveLength(2);
  });

  it('returns the services array on success', async () => {
    mockAddService.addService.mockResolvedValue({} as any);
    const services = [buildService()];
    const result = await addServicesCatalogue('CKO123', services);
    expect(result).toEqual(services);
  });

  it('throws an error when addService rejects', async () => {
    mockAddService.addService.mockRejectedValue(new Error('upstream error'));
    await expect(addServicesCatalogue('CKO123', [buildService()]))
      .rejects.toThrow('Error while add the services to upstream!');
  });

  it('passes quantity from service to ServicesInput', async () => {
    mockAddService.addService.mockResolvedValue({} as any);
    await addServicesCatalogue('CKO123', [buildService({ quantity: 3 })]);

    const call = mockAddService.addService.mock.calls[0][0];
    expect(call.traveller[0].services[0].quantity).toBe(3);
  });
});
