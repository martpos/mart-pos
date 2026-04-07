import RouteTranslationsProvider from "@/components/route-translations-provider";
import { AuthSessionSync } from "@/components/auth/auth-session-sync";
import { getActiveStoreSessionAction, getStoresAction } from "@features/stores";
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
  console.log(stores);
  let role = Array.isArray(stores) ? (stores[0]?.employee_role ?? null) : null;
  if (!role) {
    const { data: activeStore } = await getActiveStoreSessionAction();
    role = activeStore?.employee_role ?? null;
  }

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
