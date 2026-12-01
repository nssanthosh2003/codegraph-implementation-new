import { useQuery, useMutation } from '@apollo/client';
import {
  GET_FAREFAMILIES,
  CREATE_FAREFAMILY,
  UPDATE_FAREFAMILY,
  DELETE_FAREFAMILY
} from './graphql';
import { client } from '../client';

export function useFareFamilies(airlinecode: string) {
  return useQuery(GET_FAREFAMILIES, {
    variables: { airlinecode },
    client,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true
  });
}

export function useCreateFareFamily() {
  return useMutation(CREATE_FAREFAMILY, {
    client
  });
}

export function useUpdateFareFamily() {
  return useMutation(UPDATE_FAREFAMILY, {
    client
  });
}

export function useDeleteFareFamily() {
  return useMutation(DELETE_FAREFAMILY, {
    client
  });
}