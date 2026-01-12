"use client";

import { Button } from "@/components/ui/button";
import { useDeviceLogStore } from "@/hooks/use-device-log";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function ButtonLogout() {
  const supabase = createClient();
  const router = useRouter();
  const { trackDeviceLog } = useDeviceLogStore();

  const handleSignOut = async () => {
    trackDeviceLog("signup");

    await supabase.auth.signOut();
    router.refresh();
  };
  return (
    <Button variant="destructive" onClick={handleSignOut}>
      Cerrar sesión
    </Button>
  );
}
