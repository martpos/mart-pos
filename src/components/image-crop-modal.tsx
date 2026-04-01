"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Cropper,
  CropperCropArea,
  CropperDescription,
  CropperImage,
} from "@/components/ui/cropper";

type Area = { x: number; y: number; width: number; height: number };

interface ImageCropModalProps {
  open: boolean;
  imageSrc: string | null;
  aspect?: number;
  size?: number;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (file: File) => void;
}

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.crossOrigin = "anonymous";
    img.src = url;
  });

async function getCroppedImage(
  imageSrc: string,
  pixelCrop: Area,
  size: number,
): Promise<File | null> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  canvas.width = size;
  canvas.height = size;

  ctx.clearRect(0, 0, size, size);

  const cropAspect = pixelCrop.width / pixelCrop.height;
  let targetWidth = size;
  let targetHeight = size;
  let targetX = 0;
  let targetY = 0;

  if (cropAspect > 1) {
    targetHeight = size / cropAspect;
    targetY = (size - targetHeight) / 2;
  } else if (cropAspect < 1) {
    targetWidth = size * cropAspect;
    targetX = (size - targetWidth) / 2;
  }

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    targetX,
    targetY,
    targetWidth,
    targetHeight,
  );

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return resolve(null);
        resolve(new File([blob], "image.png", { type: "image/png" }));
      },
      "image/png",
    );
  });
}

export function ImageCropModal({
  open,
  imageSrc,
  aspect = 1,
  size = 1900,
  loading = false,
  onClose,
  onConfirm,
}: ImageCropModalProps) {
  const [zoom, setZoom] = useState(1);
  const [minZoom, setMinZoom] = useState(0.25);
  const [cropArea, setCropArea] = useState<Area | null>(null);

  const onCropComplete = useCallback((area: Area | null) => {
    setCropArea(area);
  }, []);

  useEffect(() => {
    if (!open || !imageSrc) return;

    let isMounted = true;

    createImage(imageSrc)
      .then((image) => {
        if (!isMounted) return;

        const naturalAspect = image.width / image.height;
        const fitZoom =
          naturalAspect >= aspect
            ? aspect / naturalAspect
            : naturalAspect / aspect;
        const nextMinZoom = Math.max(0.05, Math.min(1, fitZoom));

        setMinZoom(nextMinZoom);
        setZoom(nextMinZoom);
      })
      .catch(() => {
        if (!isMounted) return;
        setMinZoom(0.25);
        setZoom(1);
      });

    return () => {
      isMounted = false;
    };
  }, [aspect, imageSrc, open]);

  async function handleConfirm() {
    if (!imageSrc || !cropArea) return;

    const file = await getCroppedImage(imageSrc, cropArea, size);
    if (!file) return;
    onConfirm(file);
    setZoom(minZoom);
    setCropArea(null);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Recortar imagen</DialogTitle>
          <DialogDescription>
            Ajusta el encuadre antes de guardar
          </DialogDescription>
        </DialogHeader>

        {imageSrc && (
          <>
            <Cropper
              className="h-64"
              image={imageSrc}
              aspectRatio={aspect}
              minZoom={minZoom}
              maxZoom={5}
              zoom={zoom}
              onZoomChange={setZoom}
              onCropChange={onCropComplete}
            >
              <CropperDescription />
              <CropperImage />
              <CropperCropArea />
            </Cropper>

            <div className="flex items-center gap-2">
              <Slider
                min={minZoom}
                max={5}
                step={0.1}
                value={[zoom]}
                onValueChange={(v) => setZoom(v[0])}
              />
              <span className="w-10 text-sm">{zoom.toFixed(1)}x</span>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" disabled={loading} onClick={onClose}>
                Cancelar
              </Button>

              <Button onClick={handleConfirm} disabled={loading}>
                Usar imagen
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
