import RouteTranslationsProvider from "@/components/route-translations-provider";
import { AuthSessionSync } from "@/components/auth/auth-session-sync";

export default async function EmployeeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const namespaces = ["app-employee", "settings"];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <AuthSessionSync />
      {children}
    </RouteTranslationsProvider>
  );
}
