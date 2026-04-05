"use client";

import { QRCode } from "react-qrcode-logo";

type StoreQrDisplayProps = {
  storeUrl: string;
  logoUrl?: string | null;
  size?: number;
};

export function StoreQrDisplay({ storeUrl, logoUrl, size = 130 }: StoreQrDisplayProps) {
  return (
    <QRCode
      value={storeUrl}
      size={size}
      logoImage={logoUrl ?? undefined}
      logoWidth={32}
      logoHeight={32}
      logoPadding={3}
      logoPaddingStyle="circle"
      removeQrCodeBehindLogo
      qrStyle="dots"
      eyeRadius={6}
    />
  );
}
