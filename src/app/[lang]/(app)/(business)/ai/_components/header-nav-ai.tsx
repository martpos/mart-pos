"use client";

import { POSHeader } from "@features/pos";
import { useTranslation } from "react-i18next";

export function HeaderNavAI() {
  const { t } = useTranslation("app-ai");

  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: t("header.newChat"),
            icon: "IconMessagePlus",
            isPrimary: true,
            onClick: () => {
              window.dispatchEvent(new CustomEvent("martpos:ai-new-chat"));
            },
          },
        ]}
      />
    </div>
  );
}
