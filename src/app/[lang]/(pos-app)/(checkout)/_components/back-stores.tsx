"use client";

import { Button } from "@/components/ui/button";
import { IconArrowLeft } from "@tabler/icons-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { setLastStoreId } from "../../_actions/set-last-store";
import { useCheckoutStore } from "@/hooks/use-checkout-store";

export default function BackStores() {
  const { t } = useTranslation(["checkout"]);
  const { lang } = useParams();
  const { setRegisterId } = useCheckoutStore();

  return (
    <div className="flex justify-start">
      <Button
        onClick={() => {
          setLastStoreId("");
          setRegisterId("");
        }}
        asChild
        variant="link"
        size="sm"
      >
        <Link href={`/${lang}/checkout`} className="flex items-center gap-2">
          <IconArrowLeft className="w-4 h-4" />
          {t("select-cash-register.backToStores")}
        </Link>
      </Button>
    </div>
  );
}
