import { editServicesCatalogue, editPostOrderServicesCatalogue } from '@/modules/prime-booking/components/ancillaries/service/ancillary.edit.service';
import { addServicesCatalogue } from '@/modules/prime-booking/components/ancillaries/service/ancillary.add.service';
import { removeServicesCatalogue } from '@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service';
import { addPostOrderService } from '@/shared/services/postOrderService/postOrderService.add.service';

jest.mock('@/modules/prime-booking/components/ancillaries/service/ancillary.add.service');
jest.mock('@/modules/prime-booking/components/ancillaries/service/ancillary.remove.service');
jest.mock('@/shared/services/postOrderService/postOrderService.add.service');

jest.useFakeTimers();

const mockAdd = addServicesCatalogue as jest.MockedFunction<typeof addServicesCatalogue>;
const mockRemove = removeServicesCatalogue as jest.MockedFunction<typeof removeServicesCatalogue>;
const mockAddPostOrder = addPostOrderService as jest.MockedFunction<typeof addPostOrderService>;

const buildService = (id: string, overrides: any = {}) => ({
  id, passengerId: 'P1', flightId: 'F1', boundIndex: 0,
  name: 'Hot Meal', serviceCategory: 'Hot Meals', type: 'Meals',
  unitCapping: 1, serviceCapping: 1, oncePerPassengerPerFlight: false,
  quantity: 1, price: 25, quota: 10,
  ...overrides,
});

afterEach(() => {
  jest.clearAllMocks();
  jest.clearAllTimers();
});

afterAll(() => jest.useRealTimers());

describe('editServicesCatalogue', () => {

  it('calls addServicesCatalogue directly when storedServices is empty', async () => {
    mockAdd.mockResolvedValue([buildService('SKU1')]);
    const promise = editServicesCatalogue('CKO123', [], [buildService('SKU1')]);
    await jest.runAllTimersAsync();
    await promise;
    expect(mockAdd).toHaveBeenCalledWith('CKO123', [buildService('SKU1')]);
    expect(mockRemove).not.toHaveBeenCalled();
  });

  it('calls addServicesCatalogue directly when storedServices is null', async () => {
    mockAdd.mockResolvedValue([buildService('SKU1')]);
    const promise = editServicesCatalogue('CKO123', null as any, [buildService('SKU1')]);
    await jest.runAllTimersAsync();
    await promise;
    expect(mockAdd).toHaveBeenCalled();
  });

  it('calls only addServicesCatalogue when new services are added', async () => {
    mockAdd.mockResolvedValue([buildService('SKU2')]);
    const promise = editServicesCatalogue('CKO123', [buildService('SKU1')], [buildService('SKU1'), buildService('SKU2')]);
    await jest.runAllTimersAsync();
    await promise;
    expect(mockAdd).toHaveBeenCalledWith('CKO123', [buildService('SKU2')]);
    expect(mockRemove).not.toHaveBeenCalled();
  });

  it('calls only removeServicesCatalogue when services are removed', async () => {
    mockRemove.mockResolvedValue(undefined);
    const promise = editServicesCatalogue('CKO123', [buildService('SKU1'), buildService('SKU2')], [buildService('SKU1')]);
    await jest.runAllTimersAsync();
    await promise;
    expect(mockRemove).toHaveBeenCalledWith('CKO123', [buildService('SKU2')]);
    expect(mockAdd).not.toHaveBeenCalled();
  });

  it('calls add then remove when both are needed', async () => {
    mockAdd.mockResolvedValue([buildService('SKU2')]);
    mockRemove.mockResolvedValue(undefined);
    const promise = editServicesCatalogue('CKO123', [buildService('SKU1')], [buildService('SKU2')]);
    await jest.runAllTimersAsync();
    await promise;
    expect(mockAdd).toHaveBeenCalledWith('CKO123', [buildService('SKU2')]);
    expect(mockRemove).toHaveBeenCalledWith('CKO123', [buildService('SKU1')]);
  });

  it('add is called before remove (sequential, not parallel)', async () => {
    const callOrder: string[] = [];
    mockAdd.mockImplementation(async () => { callOrder.push('add'); return []; });
    mockRemove.mockImplementation(async () => { callOrder.push('remove'); });
    const promise = editServicesCatalogue('CKO123', [buildService('SKU1')], [buildService('SKU2')]);
    await jest.runAllTimersAsync();
    await promise;
    expect(callOrder.indexOf('add')).toBeLessThan(callOrder.indexOf('remove'));
  });

  it('returns no-changes object when stored and edited services are identical', async () => {
    const promise = editServicesCatalogue('CKO123', [buildService('SKU1')], [buildService('SKU1')]);
    await jest.runAllTimersAsync();
    const result = await promise;
    expect(mockAdd).not.toHaveBeenCalled();
    expect(mockRemove).not.toHaveBeenCalled();
    expect(result).toEqual({ success: true, message: 'No changes needed' });
  });

  it('returns addServiceResponse when only add is performed', async () => {
    const addResult = [buildService('SKU2')];
    mockAdd.mockResolvedValue(addResult as any);
    const promise = editServicesCatalogue('CKO123', [buildService('SKU1')], [buildService('SKU1'), buildService('SKU2')]);
    await jest.runAllTimersAsync();
    const result = await promise;
    expect(result).toEqual(addResult);
  });

  it('returns removeServiceResponse when only remove is performed', async () => {
    mockRemove.mockResolvedValue({ removed: true } as any);
    const promise = editServicesCatalogue('CKO123', [buildService('SKU1'), buildService('SKU2')], [buildService('SKU1')]);
    await jest.runAllTimersAsync();
    const result = await promise;
    expect(result).toEqual({ removed: true });
  });

  it('throws wrapped error when addServicesCatalogue rejects', async () => {
    mockAdd.mockRejectedValue(new Error('add failed'));
    let caught: any;
    try {
      await editServicesCatalogue('CKO123', [buildService('SKU1')], [buildService('SKU2')]);
    } catch (e) { caught = e; }
    expect(caught?.message).toBe('Failed to edit services: add failed');
  });

  it('throws wrapped error when removeServicesCatalogue rejects', async () => {
    mockRemove.mockRejectedValue(new Error('remove failed'));
    let caught: any;
    try {
      await editServicesCatalogue('CKO123', [buildService('SKU1'), buildService('SKU2')], [buildService('SKU1')]);
    } catch (e) { caught = e; }
    expect(caught?.message).toBe('Failed to edit services: remove failed');
  });

  it('wraps non-Error rejections with Unknown error message', async () => {
    mockAdd.mockRejectedValue('string error');
    let caught: any;
    try {
      await editServicesCatalogue('CKO123', [buildService('SKU1')], [buildService('SKU2')]);
    } catch (e) { caught = e; }
    expect(caught?.message).toBe('Failed to edit services: Unknown error');
  });
});

describe('editPostOrderServicesCatalogue', () => {
  it('returns no-op response when no new services are present', async () => {
    const services = [buildService('SKU1')]

    const result = await editPostOrderServicesCatalogue(
      'ORD123',
      services,
      services,
      'CFT-1',
      'Doe',
    )

    expect(result).toEqual({ success: true, message: 'No new services to add' })
    expect(mockAddPostOrder).not.toHaveBeenCalled()
  })

  it('transforms and sends only new services grouped by traveller', async () => {
    mockAddPostOrder.mockResolvedValue({ success: true } as any)

    const stored = [buildService('S1', { passengerId: 'P1', quantity: 1 })]
    const edited = [
      ...stored,
      buildService('S2', { passengerId: 'P1', quantity: 2 }),
      buildService('S3', { passengerId: 'P2', quantity: 1 }),
    ]

    await editPostOrderServicesCatalogue('ORD123', stored as any, edited as any, 'TOKEN-1', 'Doe')

    expect(mockAddPostOrder).toHaveBeenCalledWith({
      orderId: 'ORD123',
      clientFactToken: 'TOKEN-1',
      lastName: 'Doe',
      traveller: expect.arrayContaining([
        {
          id: 'P1',
          services: [{ id: 'S2', quantity: 2 }],
        },
        {
          id: 'P2',
          services: [{ id: 'S3', quantity: 1 }],
        },
      ]),
    })
  })

  it('returns API response for successful post-order add', async () => {
    const apiResponse = { success: true, data: { added: 1 } }
    mockAddPostOrder.mockResolvedValue(apiResponse as any)

    const result = await editPostOrderServicesCatalogue(
      'ORD123',
      [buildService('S1')] as any,
      [buildService('S1'), buildService('S2')] as any,
      'CFT-2',
      'Doe',
    )

    expect(result).toEqual(apiResponse)
  })

  it('throws wrapped error when post-order add fails with Error', async () => {
    mockAddPostOrder.mockRejectedValue(new Error('post-order failed'))

    await expect(
      editPostOrderServicesCatalogue(
        'ORD123',
        [buildService('S1')] as any,
        [buildService('S1'), buildService('S2')] as any,
      ),
    ).rejects.toThrow('Failed to edit post order services: post-order failed')
  })

  it('throws Unknown error for non-Error rejection in post-order add', async () => {
    mockAddPostOrder.mockRejectedValue('boom')

    await expect(
      editPostOrderServicesCatalogue(
        'ORD123',
        [buildService('S1')] as any,
        [buildService('S1'), buildService('S2')] as any,
      ),
    ).rejects.toThrow('Failed to edit post order services: Unknown error')
  })
})
