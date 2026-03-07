import { redirect } from "next/navigation";

export default async function ClientsRedirectPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  redirect(`/${lang}/store/customers`);
}
