import { removeServicesCatalogue } from '@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service';
import { deleteServiceService } from '@/shared/services/deleteService/deleteServiceService';

jest.mock('@/shared/services/deleteService/deleteServiceService');

const mockDeleteService = deleteServiceService as jest.Mocked<typeof deleteServiceService>;

const buildService = (id: string) => ({
  id, passengerId: 'P1', flightId: 'F1', boundIndex: 0,
  name: 'Hot Meal', serviceCategory: 'Hot Meals', type: 'Meals',
  unitCapping: 1, serviceCapping: 1, oncePerPassengerPerFlight: false,
  quantity: 1, price: 25, quota: 10,
});

afterEach(() => jest.clearAllMocks());

describe('removeServicesCatalogue', () => {

  it('returns undefined without calling API when services is empty', async () => {
    const result = await removeServicesCatalogue('CKO123', []);
    expect(mockDeleteService.deleteService).not.toHaveBeenCalled();
    expect(result).toBeUndefined();
  });

  it('returns undefined without calling API when services is null', async () => {
    const result = await removeServicesCatalogue('CKO123', null as any);
    expect(mockDeleteService.deleteService).not.toHaveBeenCalled();
    expect(result).toBeUndefined();
  });

  it('calls deleteService with checkoutId and extracted serviceIds', async () => {
    mockDeleteService.deleteService.mockResolvedValue({} as any);
    await removeServicesCatalogue('CKO123', [buildService('SKU1'), buildService('SKU2')]);

    expect(mockDeleteService.deleteService).toHaveBeenCalledWith({
      checkoutId: 'CKO123',
      serviceIds: ['SKU1', 'SKU2'],
    });
  });

  it('calls deleteService with a single service id', async () => {
    mockDeleteService.deleteService.mockResolvedValue({} as any);
    await removeServicesCatalogue('CKO123', [buildService('SKU1')]);

    expect(mockDeleteService.deleteService).toHaveBeenCalledWith({
      checkoutId: 'CKO123',
      serviceIds: ['SKU1'],
    });
  });

  it('propagates rejection from deleteService', async () => {
    mockDeleteService.deleteService.mockRejectedValue(new Error('delete failed'));
    await expect(removeServicesCatalogue('CKO123', [buildService('SKU1')]))
      .rejects.toThrow('delete failed');
  });

  it('resolves successfully when deleteService resolves', async () => {
    mockDeleteService.deleteService.mockResolvedValue({ success: true } as any);
    await expect(removeServicesCatalogue('CKO123', [buildService('SKU1')])).resolves.not.toThrow();
  });
});
