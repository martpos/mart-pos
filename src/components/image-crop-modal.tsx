"use client";

import { useCallback, useState } from "react";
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
  size: number
): Promise<File | null> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  canvas.width = size;
  canvas.height = size;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    size,
    size
  );

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return resolve(null);
        resolve(new File([blob], "image.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9
    );
  });
}

export function ImageCropModal({
  open,
  imageSrc,
  size = 512,
  loading = false,
  onClose,
  onConfirm,
}: ImageCropModalProps) {
  const [zoom, setZoom] = useState(1);
  const [cropArea, setCropArea] = useState<Area | null>(null);

  const onCropComplete = useCallback((area: Area | null) => {
    setCropArea(area);
  }, []);

  async function handleConfirm() {
    if (!imageSrc || !cropArea) return;

    const file = await getCroppedImage(imageSrc, cropArea, size);
    if (!file) return;
    onConfirm(file);
    setZoom(1);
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
                min={1}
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
