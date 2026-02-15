import { redirect } from "next/navigation";
import { getPosEmployeeSessionAction } from "@/pos/actions/get-pos-employee-session";
import { getRolePanelRoute } from "@/lib/pos-role-access";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function StorePage({ params }: Props) {
  const { lang } = await params;
  const { data: currentEmployee } = await getPosEmployeeSessionAction();
  const panelPath = getRolePanelRoute(currentEmployee?.role);

  return redirect(`/${lang}${panelPath}`);
}
