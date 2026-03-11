"use client";

import { useEffect, useState } from "react";
import { CircleUserRoundIcon, XIcon } from "lucide-react";

import { useFileUpload } from "@/hooks/use-file-upload";
import { Button } from "@/components/ui/button";
import { ImageCropModal } from "@/components/image-crop-modal";

interface StoreLogoPickerProps {
  previewUrl: string | null;
  disabled?: boolean;
  onConfirm: (file: File) => void;
  onRemove: () => void;
  showMeta?: boolean;
  sizeClassName?: string;
}

export function StoreLogoPicker({
  previewUrl,
  disabled,
  onConfirm,
  onRemove,
  showMeta = true,
  sizeClassName = "size-16",
}: StoreLogoPickerProps) {
  const [{ files }, { removeFile, openFileDialog, getInputProps }] =
    useFileUpload({
      accept: "image/*",
    });

  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(previewUrl);

  useEffect(() => {
    setLocalPreview(previewUrl);
  }, [previewUrl]);

  const fileName = files[0]?.file.name || null;

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setRawImage(URL.createObjectURL(file));
    setCropOpen(true);
  };

  const handleConfirm = (file: File) => {
    setLocalPreview(URL.createObjectURL(file));
    onConfirm(file);
    setCropOpen(false);
    setRawImage(null);
  };

  const handleRemove = () => {
    if (files[0]?.id) removeFile(files[0].id);
    setLocalPreview(null);
    onRemove();
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <ImageCropModal
        open={cropOpen}
        imageSrc={rawImage}
        size={256}
        loading={!!disabled}
        onClose={() => {
          setCropOpen(false);
          setRawImage(null);
        }}
        onConfirm={handleConfirm}
      />

      <div className="relative inline-flex">
        <Button
          aria-label={localPreview ? "Cambiar logo" : "Subir logo"}
          className={`relative ${sizeClassName} overflow-hidden p-0 shadow-none`}
          onClick={openFileDialog}
          variant="outline"
          disabled={disabled}
        >
          {localPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt="Logo preview"
              className="size-full object-cover"
              height={64}
              src={localPreview}
              width={64}
            />
          ) : (
            <div aria-hidden="true">
              <CircleUserRoundIcon className="size-4 opacity-60" />
            </div>
          )}
        </Button>
        {localPreview && (
          <Button
            aria-label="Quitar logo"
            className="-top-2 -right-2 absolute size-6 rounded-full border-2 border-background shadow-none focus-visible:border-background"
            onClick={handleRemove}
            size="icon"
            disabled={disabled}
          >
            <XIcon className="size-3.5" />
          </Button>
        )}
        <input
          {...getInputProps()}
          onChange={handleInputChange}
          aria-label="Subir logo"
          className="sr-only"
          tabIndex={-1}
          disabled={disabled}
        />
      </div>

      {showMeta ? (
        <>
          {fileName && <p className="text-muted-foreground text-xs">{fileName}</p>}
          <p className="text-muted-foreground text-xs">
            Recomendado: 512×512 PNG o JPG.
          </p>
        </>
      ) : null}
    </div>
  );
}
