"use client";

import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function LoadingRedirect({ to }: { to: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(to);
  }, [to, router]);

  return (
    <div className="flex flex-col items-center w-full justify-center h-full">
      <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );
}
