import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function PageSubscriptions({ params }: Props) {
  const { lang } = await params;
  return redirect(`/${lang}/subscriptions/usage`);
}
