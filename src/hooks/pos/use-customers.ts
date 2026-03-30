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
import { useActiveStoreEnvironment } from "./use-store-environment";

const CUSTOMERS_CACHE_PREFIX = "pos-customers:";

function getCustomersKey(
  storeId?: string,
  environment: "sandbox" | "production" = "sandbox",
) {
  return ["store-customers", storeId, environment] as const;
}

function getCustomersSearchKey(
  storeId?: string,
  environment?: "sandbox" | "production",
  actorEmployeeId?: string,
  search?: string,
  isActive?: boolean | null,
  limit?: number,
) {
  return [
    "store-customers-search",
    storeId,
    environment ?? "sandbox",
    actorEmployeeId,
    search ?? "",
    isActive ?? "all",
    limit ?? 200,
  ] as const;
}

function getCustomersStorageKey(
  storeId: string,
  environment: "sandbox" | "production",
) {
  return `${CUSTOMERS_CACHE_PREFIX}${storeId}:${environment}`;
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
  environment: "sandbox" | "production" = "sandbox",
) {
  if (!storeId) return;
  const customers =
    (queryClient.getQueryData(getCustomersKey(storeId, environment)) as Customer[]) || [];
  set(getCustomersStorageKey(storeId, environment), { data: customers });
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
      customer.tax_id,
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
  const { environment } = useActiveStoreEnvironment(storeId);

  useEffect(() => {
    if (!storeId) return;
    let active = true;

    get<{ data: Customer[] }>(getCustomersStorageKey(storeId, environment)).then((cached) => {
      if (!active || !cached?.data?.length) return;
      queryClient.setQueryData(getCustomersKey(storeId, environment), cached.data);
    });

    return () => {
      active = false;
    };
  }, [environment, storeId, queryClient]);

  const baseQuery = useQuery({
    queryKey: getCustomersKey(storeId, environment),
    queryFn: async () => {
      if (!storeId || !actorEmployeeId) return [] as Customer[];

      const { data, error } = await getCustomersAction({
        storeId,
        environment,
        actorEmployeeId,
        search: null,
        isActive: null,
        limit,
        offset: 0,
      });

      if (error) throw error;

      const list = data || [];
      await set(getCustomersStorageKey(storeId, environment), { data: list });
      return list;
    },
    enabled: enabled && !!storeId && !!actorEmployeeId,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });

  const remoteSearchQuery = useQuery({
    queryKey: getCustomersSearchKey(
      storeId,
      environment,
      actorEmployeeId,
      trimmedSearch,
      isActive,
      limit,
    ),
    queryFn: async () => {
      if (!storeId || !actorEmployeeId || !trimmedSearch) return [] as Customer[];

      const { data, error } = await getCustomersAction({
        storeId,
        environment,
        actorEmployeeId,
        search: trimmedSearch,
        isActive: isActive ?? null,
        limit,
        offset: 0,
      });

      if (error) throw error;

      const list = data || [];
      const currentBase =
        (queryClient.getQueryData(getCustomersKey(storeId, environment)) as Customer[]) || [];
      const merged = mergeCustomers(currentBase, list);

      queryClient.setQueryData(getCustomersKey(storeId, environment), merged);
      await set(getCustomersStorageKey(storeId, environment), { data: merged });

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
  const { environment } = useActiveStoreEnvironment(storeId);

  return useMutation({
    mutationFn: async (
      input: Omit<CustomerCreateInput, "storeId" | "actorEmployeeId">,
    ) => {
      if (!storeId || !actorEmployeeId) throw new Error("Missing actor/store");
      const result = await createCustomerAction({
        storeId,
        environment,
        actorEmployeeId,
        ...input,
      });
      if (result.error) throw result.error;
      return result.data;
    },
    onMutate: async (input) => {
      if (!storeId) return { previous: [] as Customer[] };

      await queryClient.cancelQueries({
        queryKey: getCustomersKey(storeId, environment),
      });

      const previous =
        (queryClient.getQueryData(getCustomersKey(storeId, environment)) as Customer[]) || [];

      const now = new Date().toISOString();
      const optimisticId = `temp-customer-${crypto.randomUUID()}`;
      const optimistic: Customer = {
        id: optimisticId,
        store_id: storeId,
        environment,
        business_id: "",
        country_code: input.countryCode,
        full_name: input.fullName,
        legal_name: input.legalName ?? input.fullName,
        trade_name: input.tradeName ?? null,
        phone: input.phone,
        billing_phone: input.billingPhone ?? input.phone,
        address: input.address ?? null,
        email: input.email ?? null,
        billing_email: input.billingEmail ?? input.email ?? null,
        tax_id: input.taxId ?? null,
        country_fiscal_data: input.countryFiscalData ?? {},
        is_fiscal_complete: false,
        notes: input.notes ?? null,
        is_active: true,
        created_at: now,
        updated_at: now,
      };

      queryClient.setQueryData(getCustomersKey(storeId, environment), [
        optimistic,
        ...previous,
      ]);
      persistCustomers(queryClient, storeId, environment);

      return { previous, optimisticId };
    },
    onError: (_error, _input, context) => {
      if (!storeId) return;
      queryClient.setQueryData(
        getCustomersKey(storeId, environment),
        context?.previous || [],
      );
      persistCustomers(queryClient, storeId, environment);
    },
    onSuccess: (createdCustomer, _input, context) => {
      if (!storeId) return;
      const current =
        (queryClient.getQueryData(getCustomersKey(storeId, environment)) as Customer[]) || [];

      queryClient.setQueryData(
        getCustomersKey(storeId, environment),
        current.map((customer) =>
          customer.id === context?.optimisticId && createdCustomer?.id
            ? { ...customer, ...createdCustomer, id: createdCustomer.id }
            : customer,
        ),
      );
      persistCustomers(queryClient, storeId, environment);
    },
    onSettled: async () => {
      if (!storeId) return;
      await queryClient.invalidateQueries({
        queryKey: getCustomersKey(storeId, environment),
      });
    },
  });
}

export function useUpdateCustomerMutation(
  storeId: string | undefined,
  actorEmployeeId: string | undefined,
) {
  const queryClient = useQueryClient();
  const { environment } = useActiveStoreEnvironment(storeId);

  return useMutation({
    mutationFn: async (input: Omit<CustomerUpdateInput, "actorEmployeeId">) => {
      if (!actorEmployeeId) throw new Error("Missing actor");
      const result = await setCustomerDataAction({
        environment,
        actorEmployeeId,
        ...input,
      });
      if (result.error) throw result.error;
      return result.data;
    },
    onMutate: async (input) => {
      if (!storeId) return { previous: [] as Customer[] };
      await queryClient.cancelQueries({
        queryKey: getCustomersKey(storeId, environment),
      });

      const previous =
        (queryClient.getQueryData(getCustomersKey(storeId, environment)) as Customer[]) || [];

      queryClient.setQueryData(
        getCustomersKey(storeId, environment),
        previous.map((customer) =>
          customer.id === input.customerId
            ? {
                ...customer,
                full_name: input.fullName ?? customer.full_name,
                legal_name: input.legalName ?? customer.legal_name,
                trade_name: input.tradeName ?? customer.trade_name,
                phone: input.phone ?? customer.phone,
                country_code: input.countryCode ?? customer.country_code,
                billing_phone: input.billingPhone ?? customer.billing_phone,
                address: input.address ?? customer.address ?? null,
                email: input.email ?? customer.email,
                billing_email: input.billingEmail ?? customer.billing_email,
                tax_id: input.taxId ?? customer.tax_id,
                country_fiscal_data:
                  input.countryFiscalData ?? customer.country_fiscal_data,
                notes: input.notes ?? customer.notes,
                updated_at: new Date().toISOString(),
              }
            : customer,
        ),
      );

      persistCustomers(queryClient, storeId, environment);

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (!storeId) return;
      queryClient.setQueryData(
        getCustomersKey(storeId, environment),
        context?.previous || [],
      );
      persistCustomers(queryClient, storeId, environment);
    },
    onSettled: async () => {
      if (!storeId) return;
      await queryClient.invalidateQueries({
        queryKey: getCustomersKey(storeId, environment),
      });
    },
  });
}

export function useSetCustomerStatusMutation(
  storeId: string | undefined,
  actorEmployeeId: string | undefined,
) {
  const queryClient = useQueryClient();
  const { environment } = useActiveStoreEnvironment(storeId);

  return useMutation({
    mutationFn: async (input: { customerId: string; isActive: boolean }) => {
      if (!actorEmployeeId) throw new Error("Missing actor");
      const result = await setCustomerStatusAction(
        input.customerId,
        environment,
        input.isActive,
        actorEmployeeId,
      );
      if (result.error) throw result.error;
      return result.data;
    },
    onMutate: async (input) => {
      if (!storeId) return { previous: [] as Customer[] };
      await queryClient.cancelQueries({
        queryKey: getCustomersKey(storeId, environment),
      });

      const previous =
        (queryClient.getQueryData(getCustomersKey(storeId, environment)) as Customer[]) || [];

      queryClient.setQueryData(
        getCustomersKey(storeId, environment),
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

      persistCustomers(queryClient, storeId, environment);

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (!storeId) return;
      queryClient.setQueryData(
        getCustomersKey(storeId, environment),
        context?.previous || [],
      );
      persistCustomers(queryClient, storeId, environment);
    },
    onSettled: async () => {
      if (!storeId) return;
      await queryClient.invalidateQueries({
        queryKey: getCustomersKey(storeId, environment),
      });
    },
  });
}
