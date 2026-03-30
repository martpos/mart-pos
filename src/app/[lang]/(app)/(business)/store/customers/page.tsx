"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import { CustomerFormSheet } from "@/components/pos/customers/customer-form-sheet";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useCustomerSearchStore } from "@/hooks/pos/use-customer-search-store";
import {
  useCustomers,
  useSetCustomerStatusMutation,
} from "@/hooks/pos/use-customers";
import { mapCustomerRpcError } from "@/lib/pos/customer-errors";
import { maskDocumentId, maskEmail, maskPhone } from "@/lib/pos/customer-mask";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { supportsElectronicInvoicingByCountry } from "@/lib/fiscal/country-availability";
import { Customer } from "@/types/customer";
import { useStore } from "@/hooks/pos/use-stores";
import { useStoreAccess } from "@/hooks/pos/use-store-access";
import { StoreAccessBlockedState } from "@/components/store/store-access-blocked-state";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import {
  IconEdit,
  IconPower,
  IconUserCircle,
  IconUserDown,
} from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useTranslation } from "react-i18next";
import { useParams } from "next/navigation";

export default function CustomersPage() {
  const { t } = useTranslation("app-store-customers");
  const { t: tAccess } = useTranslation("app-store-access");
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const queryClient = useQueryClient();
  const storeId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(storeId);
  const storeCountry = useStore((state) => state.activeStore?.country);
  const { currentEmployee } = usePOSSession();
  const actorEmployeeId = currentEmployee?.id;
  const search = useCustomerSearchStore((state) => state.search);
  const storeAccess = useStoreAccess();

  const { data: customers, isLoading } = useCustomers({
    storeId,
    actorEmployeeId,
    search,
    isActive: null,
    limit: 100,
    offset: 0,
  });

  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [pendingDeactivateCustomer, setPendingDeactivateCustomer] =
    useState<Customer | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const statusMutation = useSetCustomerStatusMutation(storeId, actorEmployeeId);

  const actorRole = String(currentEmployee?.role ?? "").toLowerCase();
  const permissions = getRolePermissionPolicy(actorRole).customers;
  const canViewFullPII = permissions.viewFullPII;
  const canCreateCustomer = permissions.create;
  const canUpdateCustomer = permissions.update;
  const canChangeStatus = permissions.deactivate;
  const canUseElectronicInvoicing =
    supportsElectronicInvoicingByCountry(storeCountry);

  const refreshCustomers = () => {
    if (!storeId) return;
    queryClient.invalidateQueries({
      queryKey: ["store-customers", storeId, environment],
    });
  };

  const handleToggleStatus = async (customer: Customer) => {
    if (!actorEmployeeId) {
      toast.error(t("errors.actorNotIdentified"));
      return;
    }

    if (!canChangeStatus) {
      toast.error(t("errors.noTogglePermission"));
      return;
    }

    const nextStatus = !customer.is_active;
    if (!nextStatus) {
      setPendingDeactivateCustomer(customer);
      return;
    }

    setIsSaving(true);

    try {
      await statusMutation.mutateAsync({
        customerId: customer.id,
        isActive: nextStatus,
      });
    } catch (error) {
      setIsSaving(false);
      toast.error(mapCustomerRpcError(error));
      return;
    }

    setIsSaving(false);
    toast.success(
      nextStatus ? t("toasts.customerActivated") : t("toasts.customerDeactivated"),
    );
    refreshCustomers();
  };

  const handleConfirmDeactivate = async () => {
    if (!pendingDeactivateCustomer) return;
    setIsSaving(true);

    try {
      await statusMutation.mutateAsync({
        customerId: pendingDeactivateCustomer.id,
        isActive: false,
      });
      toast.success(t("toasts.customerDeactivated"));
      setPendingDeactivateCustomer(null);
      refreshCustomers();
    } catch (error) {
      toast.error(mapCustomerRpcError(error));
    } finally {
      setIsSaving(false);
    }
  };

  if (!storeId || !actorEmployeeId) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          {t("permissions.selectStoreAndSession")}
        </div>
      </div>
    );
  }

  if (!permissions.view) {
    return (
      <div className="p-4">
        <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          {t("permissions.viewDenied")}
        </div>
      </div>
    );
  }

  if (!storeAccess.loading && !storeAccess.teamSetupUnlocked) {
    return (
      <StoreAccessBlockedState
        title={tAccess("teamSetup.title")}
        description={tAccess("teamSetup.description")}
        details={[
          tAccess("teamSetup.steps.product", {
            status: storeAccess.hasCreatedProduct
              ? tAccess("status.done")
              : tAccess("status.pending"),
          }),
          tAccess("teamSetup.steps.sale", {
            status: storeAccess.hasCompletedSale
              ? tAccess("status.done")
              : tAccess("status.pending"),
          }),
          tAccess("teamSetup.steps.profile", {
            status: storeAccess.basicProfileCompleted
              ? tAccess("status.done")
              : tAccess("status.pending"),
          }),
        ]}
        actions={[
          {
            label: tAccess("actions.goProducts"),
            href: `/${lang}/store/products`,
          },
          {
            label: tAccess("actions.goSell"),
            href: `/${lang}/sell`,
            variant: "outline",
          },
          {
            label: tAccess("actions.goSettings"),
            href: `/${lang}/store/settings`,
            variant: "outline",
          },
        ]}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <GenericListSkeleton rows={6} />
      </div>
    );
  }

  const list = customers ?? [];

  return (
    <div className="p-4 h-full flex flex-col gap-4">
      {list.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <IconUserCircle className="size-12 text-muted-foreground/50" />
            </EmptyMedia>
            <EmptyTitle>{t("empty.noCustomers")}</EmptyTitle>
            <EmptyDescription>
              {t("empty.noCustomersDescription")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <GenericExpandableList<Customer>
          items={list}
          identifier={(item) => item.id}
          mainInfo={{
            title: (item) => item.full_name,
            subtitle: (item) =>
              canViewFullPII ? item.phone : maskPhone(item.phone),
            mobileSubtitle: (item) =>
              canViewFullPII
                ? item.email || t("labels.noEmail")
                : maskEmail(item.email),
            showImageContainer: false,
            fallbackIcon: (
              <IconUserCircle className="size-4 text-muted-foreground" />
            ),
          }}
          columns={[
            {
              label: t("columns.phone"),
              render: (item) =>
                canViewFullPII ? item.phone : maskPhone(item.phone),
            },
              {
                label: t("columns.email"),
                render: (item) =>
                  canViewFullPII
                    ? item.email || t("labels.none")
                    : maskEmail(item.email),
              },
              ...(canUseElectronicInvoicing
                ? [
                    {
                      label: t("columns.fiscal"),
                      render: (item: Customer) =>
                        item.is_fiscal_complete
                          ? t("status.complete")
                          : t("status.pending"),
                    },
                  ]
                : []),
          ]}
          statusBadge={(item) => (
            <div className="flex items-center gap-1">
              <Badge variant={item.is_active ? "default" : "secondary"}>
                {item.is_active ? t("status.active") : t("status.inactive")}
              </Badge>
              {canUseElectronicInvoicing ? (
                <Badge
                  variant={item.is_fiscal_complete ? "default" : "outline"}
                  className={
                    item.is_fiscal_complete
                      ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                      : ""
                  }
                >
                  {item.is_fiscal_complete
                    ? t("status.fiscalOk")
                    : t("status.fiscalPending")}
                </Badge>
              ) : null}
            </div>
          )}
          actions={[
            {
              label: () => t("actions.edit"),
              icon: () => <IconEdit className="size-4" />,
              onClick: (item) => setEditCustomer(item),
              hidden: () => !canUpdateCustomer,
            },
            {
              label: (item) =>
                item.is_active ? t("actions.deactivate") : t("actions.activate"),
              icon: (item) =>
                item.is_active ? (
                  <IconUserDown className="size-4" />
                ) : (
                  <IconPower className="size-4" />
                ),
              onClick: handleToggleStatus,
              hidden: () => !canChangeStatus,
              variant: (item) => (item.is_active ? "destructive" : "default"),
            },
          ]}
          detailGroups={[
            {
              items: [
                {
                  label: t("columns.document"),
                  render: (item) =>
                    canViewFullPII
                      ? item.tax_id || t("labels.none")
                      : maskDocumentId(item.tax_id),
                },
              ],
            },
            {
              items: [
                {
                  label: t("columns.notes"),
                  render: (item) => item.notes || "-",
                },
                {
                  label: t("columns.businessName"),
                  render: (item) => item.legal_name || item.full_name,
                },
                {
                  label: t("columns.created"),
                  render: (item) =>
                    new Date(item.created_at).toLocaleDateString(),
                },
              ],
            },
          ]}
        />
      )}

      {editCustomer && (
        <CustomerFormSheet
          open={!!editCustomer}
          onOpenChange={(open) => {
            if (!open) setEditCustomer(null);
          }}
          customer={editCustomer}
          storeId={storeId}
          actorEmployeeId={actorEmployeeId}
          allowFiscalFields={canUseElectronicInvoicing}
          defaultCountryCode={storeCountry ?? "CO"}
          onCompleted={() => {
            setEditCustomer(null);
            refreshCustomers();
          }}
        />
      )}

      {!canCreateCustomer && (
        <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
          {t("permissions.createDenied")}
        </div>
      )}

      {isSaving && (
        <div className="fixed bottom-4 right-4">
          <Button size="sm" disabled>
            {t("labels.savingChanges")}
          </Button>
        </div>
      )}

      <AlertDialog
        open={!!pendingDeactivateCustomer}
        onOpenChange={(open) => !open && setPendingDeactivateCustomer(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("dialogs.deactivate.title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDeactivateCustomer
                ? t("dialogs.deactivate.description", {
                    name: pendingDeactivateCustomer.full_name,
                  })
                : t("dialogs.deactivate.confirmAction")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>
              {t("actions.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeactivate}
              disabled={isSaving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSaving ? t("actions.deactivating") : t("actions.deactivate")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
