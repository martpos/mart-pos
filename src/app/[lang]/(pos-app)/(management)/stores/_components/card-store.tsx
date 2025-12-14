import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { IconArrowRight } from "@tabler/icons-react";
import { IconBuildingStore } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";

export function CardStore({ store, lang }: { store: any; lang: string }) {
  return (
    <Link href={`/${lang}/stores/${store.id}`}>
      <Card
        id="store-one"
        key={store.id}
        className="group overflow-hidden border"
      >
        <CardContent className="flex flex-col items-center justify-between text-sm">
          <div className="flex w-full gap-4 items-center">
            {store.logo_url ? (
              <div className="h-12 w-12 relative rounded-md border">
                <Image
                  fill
                  src={store.logo_url}
                  alt={store.name}
                  className="object-cover rounded-md"
                />
              </div>
            ) : (
              <div className="h-12 w-12 flex items-center justify-center bg-muted rounded-md">
                <IconBuildingStore className="h-7 stroke-[1.5px] w-7 text-muted-foreground" />
              </div>
            )}

            <div className="flex-1 space-y-0.5">
              <h4 className="text-base font-medium">{store.name}</h4>
              <Badge variant={store.is_active ? "green" : "secondary"}>
                {store.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>

            <Button variant={"link"} size={"sm"}>
              <IconArrowRight />
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
