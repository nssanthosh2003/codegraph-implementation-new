import { renderHook } from '@testing-library/react';
import { useSyncConnectionsWithStore, useSyncActiveIndex, useConnectionErrorCheck } from '@/modules/prime-booking/components/flights/hooks/useSyncConnections';

const mockUpdateConnection = jest.fn();
const mockClearConnections = jest.fn();

jest.mock('@/common/store/globalStore', () => ({
  useGlobalStore: {
    getState: jest.fn(),
  },
}));

describe('useSyncConnections', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { useGlobalStore } = require('@/common/store/globalStore');
    (useGlobalStore.getState as jest.Mock).mockReturnValue({
      updateConnection: mockUpdateConnection,
      clearConnections: mockClearConnections,
    });
  });

  describe('useSyncConnectionsWithStore', () => {
    it('should call setLiveConnections with connections when provided', () => {
      const setLiveConnections = jest.fn();
      const connections: any[] = [
        { origin: 'JFK', destination: 'LAX', response: [] },
      ];

      renderHook(() => useSyncConnectionsWithStore(connections, setLiveConnections));

      expect(setLiveConnections).toHaveBeenCalledWith(connections);
    });

    it('should call updateConnection for each connection', () => {
      const setLiveConnections = jest.fn();
      const connections: any[] = [
        { origin: 'JFK', destination: 'LAX' },
        { origin: 'LAX', destination: 'SFO' },
      ];

      renderHook(() => useSyncConnectionsWithStore(connections, setLiveConnections));

      expect(mockUpdateConnection).toHaveBeenCalledTimes(2);
      expect(mockUpdateConnection).toHaveBeenCalledWith(0, connections[0]);
      expect(mockUpdateConnection).toHaveBeenCalledWith(1, connections[1]);
    });

    it('should call setLiveConnections([]) and clearConnections when empty array', () => {
      const setLiveConnections = jest.fn();

      renderHook(() => useSyncConnectionsWithStore([], setLiveConnections));

      expect(setLiveConnections).toHaveBeenCalledWith([]);
      expect(mockClearConnections).toHaveBeenCalled();
    });

    it('should not call setLiveConnections when connections is undefined', () => {
      const setLiveConnections = jest.fn();

      renderHook(() => useSyncConnectionsWithStore(undefined, setLiveConnections));

      expect(setLiveConnections).not.toHaveBeenCalled();
    });

    it('should not call updateConnection when connections is undefined', () => {
      const setLiveConnections = jest.fn();

      renderHook(() => useSyncConnectionsWithStore(undefined, setLiveConnections));

      expect(mockUpdateConnection).not.toHaveBeenCalled();
    });
  });

  describe('useSyncActiveIndex', () => {
    it('should call setActiveIndex with globalActiveIndex', () => {
      const setActiveIndex = jest.fn();

      renderHook(() => useSyncActiveIndex(2, setActiveIndex));

      expect(setActiveIndex).toHaveBeenCalledWith(2);
    });

    it('should sync to 0 when globalActiveIndex is 0', () => {
      const setActiveIndex = jest.fn();

      renderHook(() => useSyncActiveIndex(0, setActiveIndex));

      expect(setActiveIndex).toHaveBeenCalledWith(0);
    });

    it('should update when globalActiveIndex changes', () => {
      const setActiveIndex = jest.fn();

      const { rerender } = renderHook(
        ({ index }) => useSyncActiveIndex(index, setActiveIndex),
        { initialProps: { index: 0 } }
      );

      rerender({ index: 3 });

      expect(setActiveIndex).toHaveBeenCalledWith(0);
      expect(setActiveIndex).toHaveBeenCalledWith(3);
    });
  });

  describe('useConnectionErrorCheck', () => {
    it('should set error message when current connection has error', () => {
      const setErrorMessage = jest.fn();
      const connections: any[] = [
        { origin: 'JFK', error: { message: 'Connection failed' } },
      ];

      renderHook(() => useConnectionErrorCheck(connections, 0, setErrorMessage));

      expect(setErrorMessage).toHaveBeenCalledWith('Connection failed');
    });

    it('should not call setErrorMessage when connection has no error', () => {
      const setErrorMessage = jest.fn();
      const connections: any[] = [
        { origin: 'JFK' },
      ];

      renderHook(() => useConnectionErrorCheck(connections, 0, setErrorMessage));

      expect(setErrorMessage).not.toHaveBeenCalled();
    });

    it('should not call setErrorMessage when connections is empty', () => {
      const setErrorMessage = jest.fn();

      renderHook(() => useConnectionErrorCheck([], 0, setErrorMessage));

      expect(setErrorMessage).not.toHaveBeenCalled();
    });

    it('should use generic message when error has no message property', () => {
      const setErrorMessage = jest.fn();
      const connections: any[] = [
        { origin: 'JFK', error: {} },
      ];

      renderHook(() => useConnectionErrorCheck(connections, 0, setErrorMessage));

      expect(setErrorMessage).toHaveBeenCalledWith('An error occurred');
    });

    it('should check connection at specified activeIndex', () => {
      const setErrorMessage = jest.fn();
      const connections: any[] = [
        { origin: 'JFK' },
        { origin: 'LAX', error: { message: 'Error on second' } },
      ];

      renderHook(() => useConnectionErrorCheck(connections, 1, setErrorMessage));

      expect(setErrorMessage).toHaveBeenCalledWith('Error on second');
    });

    it('should not trigger when activeIndex connection has no error', () => {
      const setErrorMessage = jest.fn();
      const connections: any[] = [
        { origin: 'JFK', error: { message: 'Error on first' } },
        { origin: 'LAX' },
      ];

      renderHook(() => useConnectionErrorCheck(connections, 1, setErrorMessage));

      expect(setErrorMessage).not.toHaveBeenCalled();
    });
  });
});
