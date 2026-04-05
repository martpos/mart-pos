"use client";

import { QRCode } from "react-qrcode-logo";
import { useEffect, useRef, useState } from "react";

type StoreQrDisplayProps = {
  storeUrl: string;
  size?: number;
};

export function StoreQrDisplay({ storeUrl, size = 130 }: StoreQrDisplayProps) {
  const [colors, setColors] = useState({ bg: "#ffffff", fg: "#000000" });
  const bgRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const readColors = () => {
      if (bgRef.current && fgRef.current) {
        const bg = getComputedStyle(bgRef.current).backgroundColor;
        const fg = getComputedStyle(fgRef.current).color;
        setColors({ bg, fg });
      }
    };

    readColors();

    const observer = new MutationObserver(readColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={bgRef} className="bg-background hidden" aria-hidden="true" />
      <div ref={fgRef} className="text-foreground hidden" aria-hidden="true" />
      <QRCode
        value={storeUrl}
        size={size}
        bgColor={colors.bg}
        fgColor={colors.fg}
        qrStyle="dots"
        eyeRadius={6}
        quietZone={5}
      />
    </>
  );
}
