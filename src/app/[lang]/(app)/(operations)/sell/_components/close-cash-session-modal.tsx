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
import { closeCashSessionPOSAction } from "@/actions/cash-registers";
import { toast } from "sonner";
import { useCashRegisterStore } from "@/hooks/pos/use-cash-register-store";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { useTranslation } from "react-i18next";

export function CloseCashSessionModal({
  open,
  onOpenChange,
  storeId,
  cashRegisterId,
  sessionId,
  requirePin,
  onClosed,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  storeId: string;
  cashRegisterId: string;
  sessionId: string | null;
  requirePin: boolean;
  onClosed: () => void;
}) {
  const { t } = useTranslation("app-sell");
  const [closingCash, setClosingCash] = useState<number | null>(null);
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

    if (!sessionId) {
      toast.error(t("cashSession.errors.noActiveSession"));
      return;
    }
    const value = closingCash ?? Number.NaN;
    if (!Number.isFinite(value) || value < 0) {
      toast.error(t("cashSession.errors.invalidClosingCash"));
      return;
    }
    if (requirePin && pin.length < 4) {
      toast.error(t("cashSession.errors.pinRequired"));
      return;
    }

    setLoading(true);
    const { error } = await closeCashSessionPOSAction({
      sessionId,
      closingCash: value,
      pin: requirePin ? pin : null,
      actorEmployeeId: currentEmployee.id,
      environment,
    });
    setLoading(false);

    if (error) {
      toast.error(t("cashSession.errors.closeFailed"));
      return;
    }

    // Optimistic: marcar caja cerrada
    setSession(storeId, cashRegisterId, environment, "closed", null);

    setClosingCash(null);
    setPin("");
    onOpenChange(false);
    onClosed();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("cashSession.close.title")}</DialogTitle>
          <DialogDescription>
            {t("cashSession.close.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <CurrencyField
            label={t("cashSession.close.placeholder")}
            hasForm={false}
            config={currencyConfig}
            value={closingCash}
            onChange={setClosingCash}
            placeholder={t("cashSession.close.placeholder")}
          />

          {currentEmployee?.requieres_pin_cash_register && (
            <div>
              <div className="text-sm text-muted-foreground mb-2">
                {t("cashSession.pin")}
              </div>
              <InputOTP maxLength={4} value={pin} onChange={setPin}>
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
          <Button
            onClick={handleSubmit}
            disabled={loading || !sessionId}
            className="bg-destructive text-destructive-foreground"
          >
            {loading
              ? t("cashSession.close.loading")
              : t("cashSession.close.action")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
