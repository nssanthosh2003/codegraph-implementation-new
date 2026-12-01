import { useEffect } from 'react';
import { Connection } from '../models/FlightResultLists/flightData.models';
import { useGlobalStore } from '@/common/store/globalStore';

/**
 * Custom hook to sync liveConnections with global store
 */
export const useSyncConnectionsWithStore = (
  connections: Connection[] | undefined,
  setLiveConnections: React.Dispatch<React.SetStateAction<Connection[]>>
) => {
  useEffect(() => {
    if (connections && connections.length > 0) {
      setLiveConnections(connections);

      const { updateConnection } = useGlobalStore.getState();
      connections.forEach((conn, idx) => {
        updateConnection(idx, conn);
      });
    } else if (connections && connections.length === 0) {
      setLiveConnections([]);
      const { clearConnections } = useGlobalStore.getState();
      clearConnections();
    }
  }, [connections, setLiveConnections]);
};

/**
 * Custom hook to sync activeIndex with global store
 */
export const useSyncActiveIndex = (
  globalActiveIndex: number,
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>
) => {
  useEffect(() => {
    setActiveIndex(globalActiveIndex);
  }, [globalActiveIndex, setActiveIndex]);
};

/**
 * Custom hook to check for errors in current connection
 */
export const useConnectionErrorCheck = (
  liveConnections: Connection[],
  activeIndex: number,
  setErrorMessage: React.Dispatch<React.SetStateAction<string | null>>
) => {
  useEffect(() => {
    const currentConn = liveConnections[activeIndex];
    if (currentConn && (currentConn as any).error) {
      const errorMsg = (currentConn as any).error?.message || 'An error occurred';
      setErrorMessage(errorMsg);
    }
  }, [liveConnections, activeIndex, setErrorMessage]);
};
