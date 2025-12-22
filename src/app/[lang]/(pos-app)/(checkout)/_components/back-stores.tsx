"use client";

import { Button } from "@/components/ui/button";
import { IconArrowLeft } from "@tabler/icons-react";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { setLastStoreId } from "../../_actions/set-last-store";
import { useCheckoutStore } from "@/hooks/use-checkout-store";

export default function BackStores() {
  const { t } = useTranslation(["checkout"]);
  const { lang } = useParams<{ lang: string }>();
  const router = useRouter();
  const { setRegisterId } = useCheckoutStore();

  const handleBack = async () => {
    setRegisterId("");
    await setLastStoreId("");
    router.push(`/${lang}/checkout`);
  };

  return (
    <div className="flex justify-start">
      <Button
        onClick={handleBack}
        variant="link"
        size="sm"
        className="flex items-center gap-2"
      >
        <IconArrowLeft className="w-4 h-4" />
        {t("select-cash-register.backToStores")}
      </Button>
    </div>
  );
}
