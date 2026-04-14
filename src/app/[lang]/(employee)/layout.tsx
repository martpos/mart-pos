import RouteTranslationsProvider from "@/components/route-translations-provider";
import { AuthSessionSync } from "@/components/auth/auth-session-sync";
import {
  getActiveStoreSessionAction,
  getStoresAction,
  resolveActiveStoreRole,
} from "@features/stores";
import { getRolePanelRoute } from "@features/pos";
import { redirect } from "next/navigation";

export default async function EmployeeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: stores } = await getStoresAction();
  const { data: activeStore } = await getActiveStoreSessionAction();
  const role = resolveActiveStoreRole(
    activeStore?.employee_role ?? null,
    Array.isArray(stores) ? stores.map((store) => store?.employee_role) : [],
  );

  if (role && role !== "cashier") {
    redirect(`/${lang}${getRolePanelRoute(role)}`);
  }

  const namespaces = ["app-employee", "settings"];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <AuthSessionSync />
      {children}
    </RouteTranslationsProvider>
  );
}
