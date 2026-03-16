"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CompassIcon, HomeIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export default function NotFoundPage() {
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";

  return (
    <div className="relative flex min-h-[70vh] w-full items-center justify-center overflow-hidden px-4">
      <Empty className="border-none">
        <EmptyHeader>
          <EmptyTitle className="mask-b-from-20% mask-b-to-80% text-9xl! font-extrabold">
            404
          </EmptyTitle>
          <EmptyDescription className="-mt-8 text-foreground/80">
            Este artículo no existe o ya no está disponible.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href={`/${lang}`}>
                <HomeIcon data-icon="inline-start" />
                Ir al inicio
              </Link>
            </Button>

            <Button asChild variant="outline">
              <Link href={`/${lang}/blog`}>
                <CompassIcon data-icon="inline-start" />
                Ver blog
              </Link>
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </div>
  );
}
