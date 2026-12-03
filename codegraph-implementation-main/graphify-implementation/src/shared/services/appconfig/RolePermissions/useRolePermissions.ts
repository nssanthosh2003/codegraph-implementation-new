import { useQuery, useMutation } from '@apollo/client';
import { client } from '../client';
import { 
  GET_ROLES, 
  GET_PERMISSIONS, 
  GET_ROLE_PERMISSIONS,
  CREATE_ROLE,
  CREATE_ROLE_PERMISSION, 
  DELETE_ROLE_PERMISSION, 
  DELETE_ROLE,
  UPDATE_ROLE
} from './graphql';
import { RoleInput, RolePermissionInput } from '../types';

export const useRoles = (airlinecode: string) => {
  return useQuery(GET_ROLES, {
    variables: { airlinecode },
    client: client,
    skip: !airlinecode
  });
};

export const usePermissions = () => {
  return useQuery(GET_PERMISSIONS, {
    client: client
  });
};

export const useRolePermissions = (airlinecode: string) => {
  return useQuery(GET_ROLE_PERMISSIONS, {
    variables: { airlinecode },
    client: client,
  skip: !airlinecode
  });
};

export const useCreateRole = (input: RoleInput) => {
  return useMutation(CREATE_ROLE, {
    variables: { input },
    client: client
  });
};

export const useCreateRolePermission = (input: RolePermissionInput) => {
  return useMutation(CREATE_ROLE_PERMISSION, {
    variables: { input },
    client: client
  });
};

export const useUpdateRole = ( role: RoleInput, input: RoleInput) => {
  return useMutation(UPDATE_ROLE, {
    variables:{ role, input},
    client: client
  })
};

export const useDeleteRolePermission = () => {
  return useMutation(DELETE_ROLE_PERMISSION, {
    client: client
  });
};

export const useDeleteRole = () => {
  return useMutation(DELETE_ROLE, {
    client: client
  })
}
