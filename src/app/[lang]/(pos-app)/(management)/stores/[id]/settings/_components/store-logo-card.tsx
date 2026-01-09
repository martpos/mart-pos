"use client";

import { ImageCropModal } from "@/components/image-crop-modal";
import { ImageUploader } from "@/components/image-uploader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface Props {
  store: {
    id: string;
    logo_url: string | null;
    name: string;
  };
}

export default function StoreLogoCard({ store }: Props) {
  const supabase = createClient();
  const { refresh } = useRouter();

  const [loading, setLoading] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(store.logo_url);

  const handleFileSelect = (file: File) => {
    if (!file) return;
    setRawImage(URL.createObjectURL(file));
    setCropOpen(true);
  };

  const handleUpload = async (file: File) => {
    try {
      setLoading(true);

      const path = `${store.id}/logo.png`;

      const { error } = await supabase.storage
        .from("store-logo")
        .upload(path, file, { upsert: true, contentType: file.type });

      if (error) {
        toast.error(error.message);
        return;
      }

      const { data } = supabase.storage.from("store-logo").getPublicUrl(path);

      await supabase.rpc("set_store_logo", {
        p_store_id: store.id,
        p_logo_url: `${data.publicUrl}?v=${Date.now()}`,
      });

      toast.success("Logo actualizado");
      setLogoPreview(`${data.publicUrl}?v=${Date.now()}`);
      setLogoFile(null);
      refresh();
    } finally {
      setLoading(false);
      setCropOpen(false);
      setRawImage(null);
    }
  };

  const handleRemove = async () => {
    try {
      setLoading(true);

      await supabase.storage
        .from("store-logo")
        .remove([`${store.id}/logo.png`]);

      await supabase.rpc("set_store_logo", {
        p_store_id: store.id,
        p_logo_url: null,
      });

      toast.success("Logo eliminado");
      setLogoPreview(null);
      refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Logo de la tienda</CardTitle>
        <CardDescription>
          Sube el logo de tu tienda para que aparezca en las facturas y en la
          aplicación.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <ImageCropModal
          open={cropOpen}
          imageSrc={rawImage}
          size={256}
          loading={loading}
          onClose={() => {
            setCropOpen(false);
            setRawImage(null);
          }}
          onConfirm={handleUpload}
        />

        <ImageUploader
          maxSizeMB={2}
          previewUrl={logoPreview}
          onFileSelect={handleFileSelect}
          onRemove={handleRemove}
        />
      </CardContent>
    </Card>
  );
}
