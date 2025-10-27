"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type HideOnPathProps = {
  children: React.ReactNode;
  paths: string[];
};

export function HideOnPath({ children, paths }: HideOnPathProps) {
  const pathname = usePathname();
  const [currentPath, setCurrentPath] = useState<string | null>(null);

  useEffect(() => {
    if (pathname) setCurrentPath(pathname);
  }, [pathname]);

  if (!currentPath) return null;

  if (paths.includes(currentPath)) return null;

  return <>{children}</>;
}
