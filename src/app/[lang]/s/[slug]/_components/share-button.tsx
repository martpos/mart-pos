"use client";

import { useId, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { CheckIcon, CopyIcon } from "lucide-react";
import {
  IconShare2,
  IconBrandWhatsappFilled,
  IconBrandFacebookFilled,
  IconBrandXFilled,
  IconMailFilled,
} from "@tabler/icons-react";

type ShareButtonProps = {
  storeName: string;
  slug: string;
};

function ShareContent({
  storeName,
  slug,
  onClose,
}: ShareButtonProps & { onClose: () => void }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  const url = `https://martpos.app/es/s/${slug}`;
  const message = `Mira los productos de ${storeName}`;
  const encoded = encodeURIComponent(message);
  const encodedUrl = encodeURIComponent(url);

  const options = [
    {
      label: "WhatsApp",
      icon: <IconBrandWhatsappFilled className="size-4!" />,
      color: "bg-green-500/10 text-green-600 hover:bg-green-500/20",
      href: `https://wa.me/?text=${encoded}%20${encodedUrl}`,
    },
    {
      label: "Facebook",
      icon: <IconBrandFacebookFilled className="size-4!" />,
      color: "bg-blue-600/10 text-blue-600 hover:bg-blue-600/20",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: "X",
      icon: <IconBrandXFilled className="size-4!" />,
      color: "bg-foreground/10 text-foreground hover:bg-foreground/20",
      href: `https://x.com/intent/tweet?text=${encoded}&url=${encodedUrl}`,
    },
    {
      label: "Email",
      icon: <IconMailFilled className="size-4!" />,
      color: "bg-orange-500/10 text-orange-600 hover:bg-orange-500/20",
      href: `mailto:?subject=${encodeURIComponent(storeName)}&body=${encoded}%20${encodedUrl}`,
    },
  ];

  const handleCopy = () => {
    if (inputRef.current) {
      navigator.clipboard.writeText(inputRef.current.value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2">
        {options.map((opt) => (
          <a
            key={opt.label}
            href={opt.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${opt.color}`}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </a>
        ))}
      </div>

      <div className="relative">
        <Input
          id={id}
          ref={inputRef}
          className="pe-9 text-xs select-none pointer-events-none"
          tabIndex={-1}
          defaultValue={url}
          readOnly
          type="text"
        />
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                aria-label={copied ? "Copiado" : "Copiar enlace"}
                className="absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md text-muted-foreground/80 outline-none transition-[color,box-shadow] hover:text-foreground focus:z-10 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed"
                disabled={copied}
                onClick={handleCopy}
                type="button"
              >
                <div className={cn("transition-all", copied ? "scale-100 opacity-100" : "scale-0 opacity-0")}>
                  <CheckIcon aria-hidden="true" className="stroke-emerald-500" size={16} />
                </div>
                <div className={cn("absolute transition-all", copied ? "scale-0 opacity-0" : "scale-100 opacity-100")}>
                  <CopyIcon aria-hidden="true" size={16} />
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent className="px-2 py-1 text-xs">
              Copiar enlace
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}

export function ShareButton({ storeName, slug }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (isDesktop) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon-lg">
            <IconShare2 />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-4" align="end">
          <p className="font-semibold">Compartir tienda</p>
          <p className="mb-4 text-xs text-muted-foreground">Comparte esta tienda con tus amigos o conocidos.</p>
          <ShareContent storeName={storeName} slug={slug} onClose={() => setOpen(false)} />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <>
      <Button variant="ghost" size="icon-lg" onClick={() => setOpen(true)}>
        <IconShare2 />
      </Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="pb-10 px-6">
          <DrawerHeader className="mb-2">
            <DrawerTitle>Compartir tienda</DrawerTitle>
            <p className="text-xs text-muted-foreground">Comparte esta tienda con tus amigos o conocidos.</p>
          </DrawerHeader>
          <ShareContent storeName={storeName} slug={slug} onClose={() => setOpen(false)} />
        </DrawerContent>
      </Drawer>
    </>
  );
}
