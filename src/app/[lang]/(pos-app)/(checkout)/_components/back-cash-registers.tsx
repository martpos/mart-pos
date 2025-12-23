"use client";

import { Button } from "@/components/ui/button";
import { IconArrowLeft } from "@tabler/icons-react";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { setLastCashRegisterId } from "../../_actions/set-last-cash-register";

export default function BackCashRegister() {
  const { t } = useTranslation(["checkout"]);
  const { lang } = useParams<{ lang: string }>();
  const router = useRouter();
  const { setRegisterId, storeId } = useCheckoutStore();

  const handleBack = async () => {
    setRegisterId("");
    await setLastCashRegisterId("");
    router.push(`/${lang}/checkout/${storeId}`);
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
        {t("select-cash-register.backToCashRegisters")}
      </Button>
    </div>
  );
}
