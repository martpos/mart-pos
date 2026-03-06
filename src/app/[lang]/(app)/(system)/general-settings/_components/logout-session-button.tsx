"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import { clearPosEmployeeSessionAction } from "@/pos/actions/employees";
import { clearActiveStoreSessionAction } from "@/pos/actions/store/clear-active-store-session";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function LogoutSessionButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const supabase = createClient();

      await clearClientPOSData();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);

      await supabase.auth.signOut();

      toast.success("Sesion cerrada correctamente");
      setOpen(false);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error("No se pudo cerrar la sesion");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(value) => !isLoading && setOpen(value)}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Cerrando...
            </>
          ) : (
            "Cerrar sesión"
          )}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
          <AlertDialogDescription>
            Se cerrará tu sesión y se limpiarán los datos locales del POS en este dispositivo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              void handleLogout();
            }}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Cerrando...
              </>
            ) : (
              "Cerrar sesión"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
