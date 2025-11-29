const translations = {
  es: {
    insufficientStock: "Stock insuficiente",
    onlyAvailable: "Solo hay {{units}} unidades disponibles de {{name}}.",
  },
  en: {
    insufficientStock: "Insufficient stock",
    onlyAvailable: "Only {{units}} units available for {{name}}.",
  },
};

export function tCart(
  lang: "es" | "en",
  key: keyof (typeof translations)["es"],
  vars?: Record<string, string | number>
) {
  let text = translations[lang][key];

  if (vars) {
    Object.entries(vars).forEach(([k, v]) => {
      text = text.replace(`{{${k}}}`, String(v));
    });
  }
  return text;
}
