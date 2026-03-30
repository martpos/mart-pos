"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CurrencyField } from "@/components/pos/currency-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { openCashSessionAction } from "@/actions/cash-registers";
import { toast } from "sonner";
import { useCashRegisterStore } from "@/hooks/pos/use-cash-register-store";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { useTranslation } from "react-i18next";

export function OpenCashSessionModal({
  open,
  onOpenChange,
  storeId,
  cashRegisterId,
  requirePin,
  onOpened,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  storeId: string;
  cashRegisterId: string;
  requirePin: boolean;
  onOpened: () => void;
}) {
  const { t } = useTranslation("app-sell");
  const [openingCash, setOpeningCash] = useState<number | null>(null);
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const { setSession } = useCashRegisterStore();
  const { currentEmployee } = usePOSSession();
  const { environment } = useActiveStoreEnvironment(storeId);
  const currencyConfig = POS_COUNTRY_CONFIG.CO;

  const handleSubmit = async () => {
    if (!currentEmployee?.id) {
      toast.error(t("cashSession.errors.employeeNotFound"));
      return;
    }

    const value = openingCash ?? Number.NaN;
    if (!Number.isFinite(value) || value < 0) {
      toast.error(t("cashSession.errors.invalidOpeningCash"));
      return;
    }

    if (requirePin && pin.length < 4) {
      toast.error(t("cashSession.errors.pinRequired"));
      return;
    }

    setLoading(true);
    const { error } = await openCashSessionAction({
      cashRegisterId,
      openingCash: value,
      pin: requirePin ? pin : null,
      actorEmployeeId: currentEmployee.id,
      environment,
    });
    setLoading(false);

    if (error) {
      toast.error(t("cashSession.errors.openFailed"));
      return;
    }

    // Optimistic: marcar caja abierta en cache local
    setSession(storeId, cashRegisterId, environment, "open", null);

    setOpeningCash(null);
    setPin("");
    onOpenChange(false);
    onOpened();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("cashSession.open.title")}</DialogTitle>
          <DialogDescription>
            {t("cashSession.open.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <CurrencyField
            label={t("cashSession.open.placeholder")}
            hasForm={false}
            config={currencyConfig}
            value={openingCash}
            onChange={setOpeningCash}
            placeholder={t("cashSession.open.placeholder")}
          />

          {currentEmployee?.requieres_pin_cash_register && (
            <div>
              <div className="text-sm text-muted-foreground mb-2">
                {t("cashSession.pin")}
              </div>
              <InputOTP
                maxLength={4}
                value={pin}
                onChange={(value) => setPin(value)}
              >
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            </div>
          )}
        </div>

        <DialogFooter className="pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("actions.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading
              ? t("cashSession.open.loading")
              : t("cashSession.open.action")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
