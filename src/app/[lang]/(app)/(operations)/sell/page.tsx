import { ScrollArea } from "@/components/ui/scroll-area";
import { IconSearch } from "@tabler/icons-react";

export default function page() {
  const HAS_SEARCH = true;

  if (HAS_SEARCH) {
    return (
      <div className="flex items-center justify-center w-full h-[calc(100%-192px)]!">
        <div className="text-center flex text-muted-foreground items-center flex-col gap-4">
          <IconSearch className="size-7! text-muted-foreground" />
          <p className="max-w-md text-balance">
            Usa la barra de búsqueda para encontrar productos y comenzar a
            vender.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100%-192px)]! items-center justify-center flex w-full p-4"></ScrollArea>
  );
}
