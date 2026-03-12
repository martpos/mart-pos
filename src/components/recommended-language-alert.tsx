"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

export function RecommendedLanguageAlert({
  userLang,
  recommendedLang,
}: {
  userLang: string;
  recommendedLang: string;
}) {
  const [hasLoaded, setHasLoaded] = useState(false);

  if (userLang === recommendedLang) return null;

  useEffect(() => {
    const dismissedBefore = localStorage.getItem("lang-toast-dismissed");

    if (dismissedBefore !== "true") {
      setHasLoaded(true);
    } else {
      setHasLoaded(false);
    }
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;

    const timer = setTimeout(() => {
      const messages: Record<
        string,
        { title: string; description: string; button_text: string }
      > = {
        es: {
          title: "Recomendación de idioma",
          description:
            "Detectamos que tu país usa Español. ¿Quieres cambiar al idioma recomendado?",
          button_text: "Cambiar idioma",
        },
        "es-CO": {
          title: "Idioma recomendado para Colombia",
          description:
            "Parece que estás en Colombia. Te sugerimos usar Español (CO) para una mejor experiencia.",
          button_text: "Cambiar idioma",
        },
        en: {
          title: "Language recommendation",
          description:
            "We detected your region uses English. Would you like to switch?",
          button_text: "Change language",
        },
        pt: {
          title: "Recomendação de idioma",
          description:
            "Detectamos que sua região usa Português. Deseja trocar o idioma?",
          button_text: "Trocar idioma",
        },
      };

      const msg = messages[recommendedLang] ?? messages["en"];

      toast.info(msg.title, {
        description: (
          <div className="flex flex-col gap-3 mt-2">
            <span>{msg.description}</span>

            <Link
              href={`/${recommendedLang}`}
              className="px-3 py-1 rounded-md bg-foreground text-background text-sm font-medium w-fit"
            >
              {msg.button_text}
            </Link>
          </div>
        ),
        position: "bottom-right",
        richColors: false,
        duration: 999999,
        action: {
          label: "Cerrar",
          onClick: () => {
            localStorage.setItem("lang-toast-dismissed", "true");
          },
        },
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [hasLoaded, recommendedLang]);

  return null;
}
