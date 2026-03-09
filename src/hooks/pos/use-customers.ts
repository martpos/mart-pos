"use client";

import {
  createCustomerAction,
  getCustomersAction,
  setCustomerDataAction,
  setCustomerStatusAction,
} from "@/actions/customers";
import {
  Customer,
  CustomerCreateInput,
  CustomerUpdateInput,
} from "@/types/customer";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { get, set } from "idb-keyval";
import { useEffect, useMemo } from "react";

const CUSTOMERS_CACHE_PREFIX = "pos-customers:";

function getCustomersKey(storeId?: string) {
  return ["store-customers", storeId] as const;
}

function getCustomersSearchKey(
  storeId?: string,
  actorEmployeeId?: string,
  search?: string,
  isActive?: boolean | null,
  limit?: number,
) {
  return [
    "store-customers-search",
    storeId,
    actorEmployeeId,
    search ?? "",
    isActive ?? "all",
    limit ?? 200,
  ] as const;
}

function getCustomersStorageKey(storeId: string) {
  return `${CUSTOMERS_CACHE_PREFIX}${storeId}`;
}

function mergeCustomers(base: Customer[], incoming: Customer[]) {
  const map = new Map<string, Customer>();

  base.forEach((customer) => {
    map.set(customer.id, customer);
  });

  incoming.forEach((customer) => {
    const prev = map.get(customer.id);
    map.set(customer.id, prev ? { ...prev, ...customer } : customer);
  });

  return Array.from(map.values());
}

function persistCustomers(
  queryClient: ReturnType<typeof useQueryClient>,
  storeId?: string,
) {
  if (!storeId) return;
  const customers =
    (queryClient.getQueryData(getCustomersKey(storeId)) as Customer[]) || [];
  set(getCustomersStorageKey(storeId), { data: customers });
}

function filterCustomers(
  base: Customer[],
  search?: string,
  isActive?: boolean | null,
) {
  const searchValue = (search || "").trim().toLowerCase();

  return base.filter((customer) => {
    if (
      isActive !== null &&
      isActive !== undefined &&
      customer.is_active !== isActive
    ) {
      return false;
    }

    if (!searchValue) return true;

    return [
      customer.full_name,
      customer.legal_name,
      customer.phone,
      customer.billing_phone,
      customer.email,
      customer.billing_email,
      customer.document_number,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(searchValue));
  });
}

export function useCustomers({
  storeId,
  actorEmployeeId,
  search,
  isActive,
  limit = 200,
  enabled = true,
}: {
  storeId: string | undefined;
  actorEmployeeId: string | undefined;
  search?: string;
  isActive?: boolean | null;
  limit?: number;
  offset?: number;
  enabled?: boolean;
}) {
  const queryClient = useQueryClient();
  const trimmedSearch = (search || "").trim();

  useEffect(() => {
    if (!storeId) return;
    let active = true;

    get<{ data: Customer[] }>(getCustomersStorageKey(storeId)).then((cached) => {
      if (!active || !cached?.data?.length) return;
      queryClient.setQueryData(getCustomersKey(storeId), cached.data);
    });

    return () => {
      active = false;
    };
  }, [storeId, queryClient]);

  const baseQuery = useQuery({
    queryKey: getCustomersKey(storeId),
    queryFn: async () => {
      if (!storeId || !actorEmployeeId) return [] as Customer[];

      const { data, error } = await getCustomersAction({
        storeId,
        actorEmployeeId,
        search: null,
        isActive: null,
        limit,
        offset: 0,
      });

      if (error) throw error;

      const list = data || [];
      await set(getCustomersStorageKey(storeId), { data: list });
      return list;
    },
    enabled: enabled && !!storeId && !!actorEmployeeId,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });

  const remoteSearchQuery = useQuery({
    queryKey: getCustomersSearchKey(
      storeId,
      actorEmployeeId,
      trimmedSearch,
      isActive,
      limit,
    ),
    queryFn: async () => {
      if (!storeId || !actorEmployeeId || !trimmedSearch) return [] as Customer[];

      const { data, error } = await getCustomersAction({
        storeId,
        actorEmployeeId,
        search: trimmedSearch,
        isActive: isActive ?? null,
        limit,
        offset: 0,
      });

      if (error) throw error;

      const list = data || [];
      const currentBase =
        (queryClient.getQueryData(getCustomersKey(storeId)) as Customer[]) || [];
      const merged = mergeCustomers(currentBase, list);

      queryClient.setQueryData(getCustomersKey(storeId), merged);
      await set(getCustomersStorageKey(storeId), { data: merged });

      return list;
    },
    enabled:
      enabled &&
      !!storeId &&
      !!actorEmployeeId &&
      trimmedSearch.length > 0,
    staleTime: 1000 * 10,
    placeholderData: (prev) => prev,
  });

  const localFiltered = useMemo(() => {
    const base = baseQuery.data || [];
    return filterCustomers(base, trimmedSearch, isActive);
  }, [baseQuery.data, trimmedSearch, isActive]);

  const remoteFiltered = useMemo(() => {
    const base = remoteSearchQuery.data || [];
    return filterCustomers(base, trimmedSearch, isActive);
  }, [remoteSearchQuery.data, trimmedSearch, isActive]);

  const data = useMemo(() => {
    if (!trimmedSearch) return localFiltered;
    if (localFiltered.length > 0) return localFiltered;
    return remoteFiltered;
  }, [trimmedSearch, localFiltered, remoteFiltered]);

  return {
    ...baseQuery,
    data,
    allCustomers: baseQuery.data || [],
    isSearchingRemote: remoteSearchQuery.isFetching,
  };
}

export function useCreateCustomerMutation(
  storeId: string | undefined,
  actorEmployeeId: string | undefined,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      input: Omit<CustomerCreateInput, "storeId" | "actorEmployeeId">,
    ) => {
      if (!storeId || !actorEmployeeId) throw new Error("Missing actor/store");
      const result = await createCustomerAction({
        storeId,
        actorEmployeeId,
        ...input,
      });
      if (result.error) throw result.error;
      return result.data;
    },
    onMutate: async (input) => {
      if (!storeId) return { previous: [] as Customer[] };

      await queryClient.cancelQueries({ queryKey: getCustomersKey(storeId) });

      const previous =
        (queryClient.getQueryData(getCustomersKey(storeId)) as Customer[]) || [];

      const now = new Date().toISOString();
      const optimisticId = `temp-customer-${crypto.randomUUID()}`;
      const optimistic: Customer = {
        id: optimisticId,
        store_id: storeId,
        business_id: "",
        full_name: input.fullName,
        legal_name: input.legalName ?? input.fullName,
        trade_name: null,
        phone: input.phone,
        billing_phone: input.billingPhone ?? input.phone,
        address: input.address ?? null,
        email: input.email ?? null,
        billing_email: input.billingEmail ?? input.email ?? null,
        document_type_code: input.documentTypeCode ?? null,
        document_number: input.documentNumber ?? null,
        dv: null,
        municipality_id: null,
        organization_type_id: null,
        tribute_id: null,
        fiscal_responsibilities: null,
        is_fiscal_complete: false,
        notes: input.notes ?? null,
        is_active: true,
        created_at: now,
        updated_at: now,
      };

      queryClient.setQueryData(getCustomersKey(storeId), [optimistic, ...previous]);
      persistCustomers(queryClient, storeId);

      return { previous, optimisticId };
    },
    onError: (_error, _input, context) => {
      if (!storeId) return;
      queryClient.setQueryData(getCustomersKey(storeId), context?.previous || []);
      persistCustomers(queryClient, storeId);
    },
    onSuccess: (createdCustomer, _input, context) => {
      if (!storeId) return;
      const current =
        (queryClient.getQueryData(getCustomersKey(storeId)) as Customer[]) || [];

      queryClient.setQueryData(
        getCustomersKey(storeId),
        current.map((customer) =>
          customer.id === context?.optimisticId && createdCustomer?.id
            ? { ...customer, ...createdCustomer, id: createdCustomer.id }
            : customer,
        ),
      );
      persistCustomers(queryClient, storeId);
    },
    onSettled: async () => {
      if (!storeId) return;
      await queryClient.invalidateQueries({ queryKey: getCustomersKey(storeId) });
    },
  });
}

export function useUpdateCustomerMutation(
  storeId: string | undefined,
  actorEmployeeId: string | undefined,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Omit<CustomerUpdateInput, "actorEmployeeId">) => {
      if (!actorEmployeeId) throw new Error("Missing actor");
      const result = await setCustomerDataAction({
        actorEmployeeId,
        ...input,
      });
      if (result.error) throw result.error;
      return result.data;
    },
    onMutate: async (input) => {
      if (!storeId) return { previous: [] as Customer[] };
      await queryClient.cancelQueries({ queryKey: getCustomersKey(storeId) });

      const previous =
        (queryClient.getQueryData(getCustomersKey(storeId)) as Customer[]) || [];

      queryClient.setQueryData(
        getCustomersKey(storeId),
        previous.map((customer) =>
          customer.id === input.customerId
            ? {
                ...customer,
                full_name: input.fullName ?? customer.full_name,
                legal_name: input.legalName ?? customer.legal_name,
                trade_name: input.tradeName ?? customer.trade_name,
                phone: input.phone ?? customer.phone,
                billing_phone: input.billingPhone ?? customer.billing_phone,
                address: input.address ?? customer.address ?? null,
                email: input.email ?? customer.email,
                billing_email: input.billingEmail ?? customer.billing_email,
                document_type_code:
                  input.documentTypeCode ?? customer.document_type_code,
                document_number:
                  input.documentNumber ?? customer.document_number,
                dv: input.dv ?? customer.dv,
                municipality_id:
                  input.municipalityId ?? customer.municipality_id,
                organization_type_id:
                  input.organizationTypeId ?? customer.organization_type_id,
                tribute_id: input.tributeId ?? customer.tribute_id,
                fiscal_responsibilities:
                  input.fiscalResponsibilities ??
                  customer.fiscal_responsibilities,
                notes: input.notes ?? customer.notes,
                updated_at: new Date().toISOString(),
              }
            : customer,
        ),
      );

      persistCustomers(queryClient, storeId);

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (!storeId) return;
      queryClient.setQueryData(getCustomersKey(storeId), context?.previous || []);
      persistCustomers(queryClient, storeId);
    },
    onSettled: async () => {
      if (!storeId) return;
      await queryClient.invalidateQueries({ queryKey: getCustomersKey(storeId) });
    },
  });
}

export function useSetCustomerStatusMutation(
  storeId: string | undefined,
  actorEmployeeId: string | undefined,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { customerId: string; isActive: boolean }) => {
      if (!actorEmployeeId) throw new Error("Missing actor");
      const result = await setCustomerStatusAction(
        input.customerId,
        input.isActive,
        actorEmployeeId,
      );
      if (result.error) throw result.error;
      return result.data;
    },
    onMutate: async (input) => {
      if (!storeId) return { previous: [] as Customer[] };
      await queryClient.cancelQueries({ queryKey: getCustomersKey(storeId) });

      const previous =
        (queryClient.getQueryData(getCustomersKey(storeId)) as Customer[]) || [];

      queryClient.setQueryData(
        getCustomersKey(storeId),
        previous.map((customer) =>
          customer.id === input.customerId
            ? {
                ...customer,
                is_active: input.isActive,
                updated_at: new Date().toISOString(),
              }
            : customer,
        ),
      );

      persistCustomers(queryClient, storeId);

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (!storeId) return;
      queryClient.setQueryData(getCustomersKey(storeId), context?.previous || []);
      persistCustomers(queryClient, storeId);
    },
    onSettled: async () => {
      if (!storeId) return;
      await queryClient.invalidateQueries({ queryKey: getCustomersKey(storeId) });
    },
  });
}
