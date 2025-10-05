"use client";

import { usePathname } from "next/navigation";

type HideOnPathProps = {
  children: React.ReactNode;
  paths: string[]; // lista de paths donde NO se mostrará
  fallback?: React.ReactNode; // contenido a mostrar mientras se determina el path
};

/**
 * Envuelve cualquier contenido y lo oculta si el path actual está en `paths`
 */
export function HideOnPath({
  children,
  paths,
  fallback = null,
}: HideOnPathProps) {
  const pathname = usePathname();

  if (paths.includes(pathname)) {
    return fallback;
  }

  return <>{children}</>;
}
