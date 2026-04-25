"use client";

import { Button } from "@/components/ui/button";
import { useFileUpload } from "@shared/hooks";
import { IconPhoto } from "@tabler/icons-react";
import { AlertCircleIcon, XIcon } from "lucide-react";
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
  const [{ files, errors }, { openFileDialog, removeFile, getInputProps }] =
    useFileUpload({ accept, maxSize });

  const previewUrl = initialPreview ?? files[0]?.preview;
  const fileName =
    files[0]?.file instanceof File ? files[0].file.name : files[0]?.file?.name;

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > maxSize) return;
    onFileSelect(file);
  };

  const handleRemove = () => {
    if (files[0]?.id) removeFile(files[0].id);
    onFileSelect(null as any);
    if (onRemove) onRemove();
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="relative inline-flex">
        <Button
          aria-label={
            previewUrl
              ? t("imageUploader.changeImage", {
                  defaultValue: "Change image",
                })
              : t("imageUploader.selectImage", {
                  defaultValue: "Select image",
                })
          }
          className="relative h-20 w-20 overflow-hidden rounded-xl border-input bg-background p-0 shadow-none"
          onClick={openFileDialog}
          type="button"
          variant="outline"
        >
          {previewUrl ? (
            <span className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-[inherit] bg-background">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={
                  fileName ||
                  t("imageUploader.uploadedImageAlt", {
                    defaultValue: "Uploaded image",
                  })
                }
                className="block max-h-full max-w-full"
                height={80}
                src={previewUrl}
                style={{ objectFit: "contain" }}
                width={80}
              />
            </span>
          ) : (
            <div aria-hidden="true">
              <IconPhoto className="size-5 opacity-60" />
            </div>
          )}
        </Button>

        {previewUrl ? (
          <Button
            aria-label={t("imageUploader.removeImage", {
              defaultValue: "Remove image",
            })}
            className="-right-2 -top-2 absolute size-6 rounded-full border-2 border-background shadow-none focus-visible:border-background"
            onClick={handleRemove}
            size="icon"
            type="button"
          >
            <XIcon className="size-3.5" />
          </Button>
        ) : null}

        <input
          {...getInputProps()}
          onChange={handleInputChange}
          aria-label={t("imageUploader.selectImage", {
            defaultValue: "Select image",
          })}
          className="sr-only"
          tabIndex={-1}
        />
      </div>

      {fileName ? (
        <p className="max-w-48 truncate text-xs text-muted-foreground">
          {fileName}
        </p>
      ) : null}

      <p className="text-xs text-muted-foreground">
        {label ||
          t("imageUploader.recommendedImage", {
            maxSizeMB,
            defaultValue: `Recommended image up to ${maxSizeMB}MB.`,
          })}
      </p>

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
