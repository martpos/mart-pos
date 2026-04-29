"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePOSSales } from "@features/pos";
import { getSalesByRegisterAction } from "@features/cash-registers";
import { usePOSSession } from "@features/pos";

export interface SaleHistoryItem {
  key: string;
  source: "local" | "remote";
  saleId: string;
  saleNumber?: number | null;
  invoiceId: number | null;
  saleDate: string;
  total: number;
  moneyReceived: number | null;
  changeAmount?: number | null;
  method?: "cash" | "card" | "transfer";
  isOffline?: boolean;
  status: string;
  cashRegisterId?: string | null;
  cashRegisterName?: string | null;
  customerName?: string | null;
  customerEmail?: string | null;
  currencyCode?: string | null;
  hasElectronicInvoice?: boolean;
  electronicInvoiceStatus?: string | null;
  fiscal_uid?: string | null;
  employeeId?: string | null;
  employeeName?: string | null;
  error?: string | null;
  receiptType?: "none" | "ticket" | "pdf";
  items?: Array<{
    name: string;
    qty: number;
    unit_price: number;
    original_unit_price?: number;
    cost?: number | null;
    discount?: number;
    tax?: number;
    total?: number;
  }>;
  subtotal?: number;
  tax?: number;
}

export function usePOSSalesHistory({
  cashRegisterId,
  cashSessionId,
  invoiceFilter,
  enabled,
}: {
  cashRegisterId: string | null;
  cashSessionId: string | null;
  invoiceFilter: string;
  enabled: boolean;
}) {
  const { getSales } = usePOSSales();
  const { currentEmployee } = usePOSSession();
  const localSales = useMemo(
    () => (cashRegisterId ? getSales(cashRegisterId, cashSessionId) : []),
    [cashRegisterId, cashSessionId, getSales],
  );

  const invoiceId =
    invoiceFilter.trim() !== "" ? Number(invoiceFilter) : null;

  const remoteQuery = useQuery({
    queryKey: ["pos-sales", cashRegisterId, cashSessionId, invoiceId],
    queryFn: async () => {
      if (!cashRegisterId) return [];
      if (!currentEmployee?.id) return [];
      if (invoiceId != null && !Number.isFinite(invoiceId)) return [];
      const { data, error } = await getSalesByRegisterAction({
        cashRegisterId,
        cashSessionId,
        invoiceId: Number.isFinite(invoiceId as any) ? invoiceId : null,
        actorEmployeeId: currentEmployee.id,
        limit: 50,
        offset: 0,
      });
      if (error) throw error;
      return data || [];
    },
    enabled: enabled && !!cashRegisterId && !!currentEmployee?.id,
    staleTime: 10_000,
  });

  const merged = useMemo(() => {
    const byInvoice = new Map<string, SaleHistoryItem>();

    // Remote first
    for (const r of remoteQuery.data || []) {
      const key = r.invoice_id != null ? `inv:${r.invoice_id}` : `id:${r.id}`;
      const items =
        (r.items || []).map((i: any) => ({
          name: i.name,
          qty: Number(i.quantity ?? i.qty ?? 0),
          unit_price: Number(i.unit_price ?? 0),
          original_unit_price:
            i.original_unit_price != null
              ? Number(i.original_unit_price)
              : undefined,
          cost:
            i.cost != null
              ? Number(i.cost)
              : i.unit_cost != null
                ? Number(i.unit_cost)
                : i.cost_price != null
                  ? Number(i.cost_price)
                  : null,
          discount: Number(i.discount ?? 0),
          tax: Number(i.tax ?? 0),
          total: Number(i.total ?? 0),
        })) || [];
      byInvoice.set(key, {
        key,
        source: "remote",
        saleId: r.id,
        saleNumber: r.sale_number ?? null,
        invoiceId: r.invoice_id ?? null,
        saleDate: r.sale_date,
        total: Number(r.grand_total),
        moneyReceived: r.money_received ?? null,
        changeAmount: r.change_amount ?? null,
        method: r.payment_method ?? "cash",
        isOffline: r.is_offline ?? false,
        status: r.status,
        cashRegisterId: r.cash_register_id ?? null,
        cashRegisterName: r.cash_register_name ?? null,
        customerName: r.customer_name ?? null,
        customerEmail: r.customer_email ?? null,
        currencyCode: r.currency_code ?? null,
        hasElectronicInvoice: Boolean(r.has_electronic_invoice),
        electronicInvoiceStatus: r.electronic_invoice_status ?? null,
        fiscal_uid: r.fiscal_uid ?? null,
        employeeId: r.employee_id ?? null,
        employeeName: r.employee_name ?? null,
        items,
      });
    }

    // Merge local into remote (fill gaps, keep server truth when available)
    for (const l of localSales) {
      const key = l.invoiceId ? `inv:${l.invoiceId}` : `id:${l.id}`;
      if (invoiceFilter.trim() !== "") {
        if (l.invoiceId?.toString() !== invoiceFilter.trim()) continue;
      }

      const existing = byInvoice.get(key);
      if (!existing) {
        byInvoice.set(key, {
          key,
          source: "local",
          saleId: l.remoteSaleId || l.id,
          saleNumber: l.invoiceId ?? null,
          invoiceId: l.invoiceId ?? null,
          saleDate: l.saleDate || l.createdAt,
          total: l.total,
          moneyReceived: l.moneyReceived ?? null,
          changeAmount: l.changeAmount ?? null,
          method: l.method,
          isOffline: l.isOffline ?? false,
          status: l.status,
          cashRegisterId: l.cashRegisterId ?? null,
          customerName: null,
          customerEmail: null,
          currencyCode: null,
          hasElectronicInvoice: false,
          electronicInvoiceStatus: null,
          fiscal_uid: null,
          employeeId: l.employeeId ?? null,
          employeeName: l.employeeName ?? null,
          error: l.error,
          receiptType: l.receiptType,
          items: l.items.map((i) => ({
            name: i.name,
            qty: i.qty,
            unit_price: i.unit_price,
            original_unit_price: i.original_unit_price,
            cost: i.cost ?? null,
            discount: i.discount,
            tax: i.tax,
            total: i.unit_price * i.qty,
          })),
          subtotal: l.subtotal,
          tax: l.tax,
        });
        continue;
      }

      byInvoice.set(key, {
        ...existing,
        // Prefer server values, but fill missing pieces from local
        employeeId: existing.employeeId || l.employeeId || null,
        employeeName: existing.employeeName || l.employeeName || null,
        method: existing.method || l.method,
        saleNumber: existing.saleNumber ?? l.invoiceId ?? null,
        cashRegisterId: existing.cashRegisterId ?? l.cashRegisterId ?? null,
        changeAmount:
          existing.changeAmount != null
            ? existing.changeAmount
            : l.changeAmount ?? null,
        isOffline: existing.isOffline ?? l.isOffline ?? false,
        items:
          (existing.items && existing.items.length > 0
            ? existing.items
            : l.items.map((i) => ({
                name: i.name,
                qty: i.qty,
                unit_price: i.unit_price,
                original_unit_price: i.original_unit_price,
                cost: i.cost ?? null,
                discount: i.discount,
                tax: i.tax,
                total: i.unit_price * i.qty,
              }))) || [],
        subtotal: existing.subtotal ?? l.subtotal,
        tax: existing.tax ?? l.tax,
        moneyReceived: existing.moneyReceived ?? l.moneyReceived ?? null,
        // Keep local error visibility if exists
        error: existing.error || l.error,
        // If server says synced, keep it
        status: existing.status || l.status,
      });
    }

    return Array.from(byInvoice.values()).sort(
      (a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime(),
    );
  }, [remoteQuery.data, localSales, invoiceFilter]);

  return {
    sales: merged,
    isLoading: remoteQuery.isLoading,
    error: remoteQuery.error,
    refetch: remoteQuery.refetch,
  };
}
