import { useQuery, useMutation } from '@apollo/client';
import {
  GET_FREQUENT_FLYER_PROGRAMS,
  CREATE_FREQUENT_FLYER_PROGRAMS,
  UPDATE_FREQUENT_FLYER_PROGRAMS,
  DELETE_FREQUENT_FLYER_PROGRAMS,
  BULK_UPDATE_FREQUENT_FLYER_PROGRAMS_STATUS,
} from './graphql';
import {
  FrequentFlyerPrograms,
  FrequentFlyerProgramsInput,
  FrequentFlyerProgramsResponse,
  DeleteResponse,
} from './types';

export function useGetFrequentFlyerPrograms(airlinecode: string) {
  return useQuery<{ getFrequentFlyerPrograms: FrequentFlyerProgramsResponse }>(GET_FREQUENT_FLYER_PROGRAMS, {
    variables: { airlinecode },
  });
}

export function useCreateFrequentFlyerPrograms() {
  return useMutation<{ createFrequentFlyerPrograms: FrequentFlyerProgramsResponse }, { input: FrequentFlyerProgramsInput }>(
    CREATE_FREQUENT_FLYER_PROGRAMS
  );
}

export function useUpdateFrequentFlyerPrograms() {
  return useMutation<{ updateFrequentFlyerPrograms: FrequentFlyerProgramsResponse }, { existingData: FrequentFlyerProgramsInput; input: FrequentFlyerProgramsInput }>(
    UPDATE_FREQUENT_FLYER_PROGRAMS
  );
}

export function useDeleteFrequentFlyerPrograms() {
  return useMutation<{ deleteFrequentFlyerPrograms: DeleteResponse }, { input: FrequentFlyerProgramsInput }>(
    DELETE_FREQUENT_FLYER_PROGRAMS
  );
}

export function useBulkUpdateFrequentFlyerProgramsStatus() {
  return useMutation<{ bulkUpdateFrequentFlyerProgramsStatus: DeleteResponse }, { input: any }>(
    BULK_UPDATE_FREQUENT_FLYER_PROGRAMS_STATUS
  );
}
