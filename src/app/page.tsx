import i18nConfig from "@/i18n-config";
import { redirect } from "next/navigation";

export default function page() {
  return redirect(i18nConfig.defaultLocale);
}
