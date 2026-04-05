"use client";

import { Button } from "@/components/ui/button";
import { IconDownload } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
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

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function downloadCard(
  qrCanvas: HTMLCanvasElement,
  storeName: string,
  logoUrl?: string | null,
) {
  const S = 3; // scale factor for high-DPI output
  const W = 500 * S;
  const PAD = 40 * S;
  const LOGO_SIZE = 100 * S;
  const QR_SIZE = Math.min(qrCanvas.width, W - PAD * 2);
  const BAR = 6 * S;
  const H = PAD + LOGO_SIZE + 20 * S + 40 * S + 24 * S + QR_SIZE + PAD;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Top accent bar
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, 0, W, BAR);

  let y = PAD;

  // Logo or initial
  const cx = W / 2;
  if (logoUrl) {
    try {
      const logo = await loadImage(logoUrl);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, y + LOGO_SIZE / 2, LOGO_SIZE / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logo, cx - LOGO_SIZE / 2, y, LOGO_SIZE, LOGO_SIZE);
      ctx.restore();
    } catch {
      drawInitial(ctx, cx, y + LOGO_SIZE / 2, LOGO_SIZE / 2, storeName);
    }
  } else {
    drawInitial(ctx, cx, y + LOGO_SIZE / 2, LOGO_SIZE / 2, storeName);
  }
  y += LOGO_SIZE + 20 * S;

  // Store name
  ctx.fillStyle = "#18181b";
  ctx.font = `bold ${28 * S}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(storeName, cx, y);
  y += 24 * S;

  // QR code — drawn at native size (already high-res)
  ctx.drawImage(qrCanvas, cx - QR_SIZE / 2, y, QR_SIZE, QR_SIZE);

  // Bottom accent bar
  ctx.fillStyle = "#18181b";
  ctx.fillRect(0, H - BAR, W, BAR);

  const link = document.createElement("a");
  link.download = `qr-${storeName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function drawInitial(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  storeName: string,
) {
  ctx.fillStyle = "#18181b";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${radius}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(storeName.charAt(0).toUpperCase(), cx, cy);
}

function QrContent({
  storeName,
  storeUrl,
  logoUrl,
}: Omit<StoreQrModalProps, "children">) {
  const [colors, setColors] = useState({ bg: "#ffffff", fg: "#000000" });
  const bgRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);
  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const qrDownloadRef = useRef<HTMLDivElement>(null);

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

  const handleDownload = () => {
    const canvas = qrDownloadRef.current?.querySelector("canvas");
    if (!canvas) return;
    downloadCard(canvas, storeName, logoUrl);
  };

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div ref={bgRef} className="bg-background hidden" aria-hidden="true" />
      <div ref={fgRef} className="text-foreground hidden" aria-hidden="true" />
      <div ref={qrWrapperRef}>
        <QRCode
          value={storeUrl}
          size={220}
          bgColor={colors.bg}
          fgColor={colors.fg}
          qrStyle="dots"
          quietZone={5}
          eyeRadius={6}
        />
      </div>
      {/* QR oculto con colores fijos para la descarga */}
      <div ref={qrDownloadRef} className="hidden" aria-hidden="true">
        <QRCode
          value={storeUrl}
          size={500}
          bgColor="#ffffff"
          fgColor="#18181b"
          qrStyle="dots"
          quietZone={10}
          eyeRadius={6}
        />
      </div>
      <p className="text-sm text-muted-foreground text-center leading-snug">
        Escanéalo y entra directo a{" "}
        <span className="font-medium text-foreground">{storeName}</span>
        <br />
        sin escribir nada
      </p>
      <Button
        variant="default"
        size="sm"
        onClick={handleDownload}
        className="gap-2"
      >
        <IconDownload className="h-4 w-4" />
        Descargar QR
      </Button>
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
            <QrContent
              storeName={storeName}
              storeUrl={storeUrl}
              logoUrl={logoUrl}
            />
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
          <QrContent
            storeName={storeName}
            storeUrl={storeUrl}
            logoUrl={logoUrl}
          />
        </DrawerContent>
      </Drawer>
    </>
  );
}
