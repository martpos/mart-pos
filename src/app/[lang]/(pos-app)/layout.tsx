import { HideOnPath } from "@/components/hide-on-path";
import { BusinessCreateAlertForm } from "./_components/business-initializer";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
    <>
      <HideOnPath paths={[`/${lang}/invite-employee`]} fallback={children}>
        <BusinessCreateAlertForm />
      </HideOnPath>
      {children}
    </>
  );
}
