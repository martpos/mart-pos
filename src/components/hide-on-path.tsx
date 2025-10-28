"use client";

import { usePathname } from "next/navigation";

type HideOnPathProps = {
  children: React.ReactNode;
  paths: string[];
  fallback?: React.ReactNode;
  matchType?: "exact" | "startsWith";
};

export function HideOnPath({
  children,
  paths,
  fallback = null,
  matchType = "exact",
}: HideOnPathProps) {
  const pathname = usePathname();

  const isHidden = paths.some((path) =>
    matchType === "startsWith" ? pathname.startsWith(path) : pathname === path
  );

  // 👇 clave única por ruta para que React remonte el componente al cambiar
  return isHidden ? fallback : children;
}
