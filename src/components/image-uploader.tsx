"use client";

import { Button } from "@/components/ui/button";
import { useFileUpload } from "@/hooks/use-file-upload";
import { AlertCircleIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  onRemove?: () => void;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
  previewUrl?: string | null;
}

export function ImageUploader({
  onFileSelect,
  onRemove,
  accept = "image/svg+xml,image/png,image/jpeg,image/jpg,image/gif/webp,image/webp",
  maxSizeMB = 2,
  label,
  previewUrl: initialPreview = null,
}: ImageUploaderProps) {
  const { t } = useTranslation("app-common");
  const maxSize = maxSizeMB * 1024 * 1024;
  const [
    { files, isDragging, errors },
    {
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop: originalHandleDrop,
      openFileDialog,
      removeFile,
      getInputProps,
    },
  ] = useFileUpload({ accept, maxSize });

  const previewUrl = files[0]?.preview || initialPreview;

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    originalHandleDrop(event);
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleRemove = () => {
    if (files[0]?.id) removeFile(files[0].id);
    onFileSelect(null as any);
    if (onRemove) onRemove();
  };

  return (
    <div className="flex w-full items-center justify-center flex-col gap-2">
      <div
        className="relative w-full flex min-h-52 flex-col items-center justify-center overflow-hidden rounded-xl border border-input border-dashed p-4 transition-colors data-[dragging=true]:bg-accent/50"
        data-dragging={isDragging || undefined}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          {...getInputProps()}
          onChange={handleInputChange}
          className="sr-only"
        />

        {previewUrl ? (
          <div className="inset-0 w-full flex items-center justify-center p-4">
            <Image
              alt={
                files[0]?.file?.name ||
                t("imageUploader.uploadedImageAlt", {
                  defaultValue: "Uploaded image",
                })
              }
              className="mx-auto max-h-full rounded object-contain"
              src={previewUrl}
              width={150}
              height={150}
            />
          </div>
        ) : (
          <div className="flex w-full flex-col items-center justify-center text-center">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full border bg-background">
              <ImageIcon className="h-4 w-4 opacity-60" />
            </div>
            <p className="mb-1.5 font-medium text-sm">
              {label ||
                t("imageUploader.dropHere", {
                  defaultValue: "Drag your image here",
                })}
            </p>
            <p className="text-muted-foreground text-xs">
              {accept.replace(/image\//g, "").replace(/,/g, ", ")} (max.{" "}
              {maxSizeMB}MB)
            </p>
            <Button
              type="button"
              className="mt-4"
              onClick={openFileDialog}
              variant="outline"
            >
              <UploadIcon className="h-4 w-4 mr-1 opacity-60" />
              {t("imageUploader.selectImage", {
                defaultValue: "Select image",
              })}
            </Button>
          </div>
        )}

        {previewUrl && (
          <button
            type="button"
            aria-label={t("imageUploader.removeImage", {
              defaultValue: "Remove image",
            })}
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            onClick={handleRemove}
          >
            <XIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {errors.length > 0 && (
        <div
          className="flex items-center gap-1 text-destructive text-xs"
          role="alert"
        >
          <AlertCircleIcon className="h-3 w-3 shrink-0" />
          <span>{errors[0]}</span>
        </div>
      )}
    </div>
  );
}
