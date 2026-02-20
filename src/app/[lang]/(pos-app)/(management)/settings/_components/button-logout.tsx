"use client";

import { Button } from "@/components/ui/button";
import { useDeviceLogStore } from "@/hooks/use-device-log";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import { clearActiveStoreSessionAction } from "@/pos/actions/clear-active-store-session";
import { clearPosEmployeeSessionAction } from "@/pos/actions/clear-pos-employee-session";
import { setLastCashRegisterId } from "@/app/[lang]/(pos-app)/_actions/set-last-cash-register";
import { setLastStoreId } from "@/app/[lang]/(pos-app)/_actions/set-last-store";
import { useRouter } from "next/navigation";

export function ButtonLogout() {
  const supabase = createClient();
  const router = useRouter();
  const { trackDeviceLog } = useDeviceLogStore();

  const handleSignOut = async () => {
    trackDeviceLog("signup");

    await clearClientPOSData();
    await Promise.allSettled([
      clearPosEmployeeSessionAction(),
      clearActiveStoreSessionAction(),
      setLastCashRegisterId(""),
      setLastStoreId(""),
    ]);
    await supabase.auth.signOut();
    router.refresh();
  };
  return (
    <Button variant="destructive" onClick={handleSignOut}>
      Cerrar sesión
    </Button>
  );
}
