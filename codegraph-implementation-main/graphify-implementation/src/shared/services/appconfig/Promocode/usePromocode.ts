import { useQuery, useMutation } from "@apollo/client";
import {
  GET_PROMOCODES,
  CREATE_PROMOCODE,
  UPDATE_PROMOCODE,
  DELETE_PROMOCODE,
} from "./graphql";
import { client } from "../client";
import { PromocodeInput } from "../types";

export const usePromocodes = (airlinecode: string) =>
  useQuery(GET_PROMOCODES, {
    variables: { airlinecode },
    client,
    skip: !airlinecode,
  });

export const useCreatePromocode = () =>
  useMutation(CREATE_PROMOCODE, {
    client,
  });

export const useUpdatePromocode = () =>
  useMutation(UPDATE_PROMOCODE, {
    client,
  });

export const useDeletePromocode = () =>
  useMutation(DELETE_PROMOCODE, {
    client,
  });