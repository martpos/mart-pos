"use client";

import { CheckIcon, LinkIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Button
      className="h-auto cursor-pointer px-0 text-blue-500 hover:text-blue-500/80"
      onClick={handleCopy}
      type="button"
      variant="link"
    >
      {copied ? (
        <CheckIcon className="size-4" />
      ) : (
        <LinkIcon className="size-4" />
      )}
      {copied ? "Copiado" : "Copiar enlace"}
    </Button>
  );
}
