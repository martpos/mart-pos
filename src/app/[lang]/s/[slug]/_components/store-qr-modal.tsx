"use client";

import { useState } from "react";
import { QRCode } from "react-qrcode-logo";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";

type StoreQrModalProps = {
  storeName: string;
  storeUrl: string;
  logoUrl?: string | null;
  children: React.ReactNode;
};

function QrContent({
  storeName,
  storeUrl,
  logoUrl,
}: Omit<StoreQrModalProps, "children">) {
  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <QRCode
        value={storeUrl}
        size={220}
        logoImage={logoUrl ?? undefined}
        logoWidth={50}
        logoHeight={50}
        logoPadding={4}
        logoPaddingStyle="circle"
        removeQrCodeBehindLogo
        qrStyle="dots"
        eyeRadius={6}
      />
      <p className="text-sm text-muted-foreground text-center">
        Escanea para visitar <span className="font-medium text-foreground">{storeName}</span>
      </p>
    </div>
  );
}

export function StoreQrModal({
  storeName,
  storeUrl,
  logoUrl,
  children,
}: StoreQrModalProps) {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const trigger = (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="focus:outline-none"
      aria-label="Ver código QR de la tienda"
    >
      {children}
    </button>
  );

  if (isDesktop) {
    return (
      <>
        {trigger}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-xs">
            <DialogHeader>
              <DialogTitle>Código QR</DialogTitle>
            </DialogHeader>
            <QrContent storeName={storeName} storeUrl={storeUrl} logoUrl={logoUrl} />
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      {trigger}
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="pb-10 px-6">
          <DrawerHeader>
            <DrawerTitle>Código QR</DrawerTitle>
          </DrawerHeader>
          <QrContent storeName={storeName} storeUrl={storeUrl} logoUrl={logoUrl} />
        </DrawerContent>
      </Drawer>
    </>
  );
}
